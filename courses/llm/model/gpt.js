// CPU reference implementation. Matrices are row-major [output, input].
// All operations use float64 so the notebook can check every gradient.
export const dimensions = Object.freeze({ context: 32, width: 32, heads: 4, layers: 2, hidden: 128 });
const { context, width: D, heads: H, layers, hidden } = dimensions;
const headSize = D / H;
const zeros = (length) => new Float64Array(length);

export function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function shapes(vocab) {
  const shape = { token: [vocab, D], position: [context, D] };
  function layer(key, input, output) {
    shape[key + '.weight'] = [output, input];
    shape[key + '.bias'] = [output];
  }
  function norm(key) {
    shape[key + '.weight'] = [D];
    shape[key + '.bias'] = [D];
  }
  for (let i = 0; i < layers; i++) {
    const name = 'blocks.' + i + '.';
    norm(name + 'ln1');
    layer(name + 'qkv', D, 3 * D);
    layer(name + 'projection', D, D);
    norm(name + 'ln2');
    layer(name + 'expand', D, hidden);
    layer(name + 'shrink', hidden, D);
  }
  norm('final');
  shape.output = [vocab, D];
  return shape;
}

export function initialize(vocab, seed) {
  const next = random(seed);
  const weights = {};
  for (const [key, [rows, cols]] of Object.entries(shapes(vocab))) {
    const w = (weights[key] = zeros(rows * (cols || 1)));
    if (cols) {
      for (let i = 0; i < w.length; i++) w[i] = (next() - 0.5) * 0.08;
    } else if (key.endsWith('.weight')) w.fill(1);
  }
  return weights;
}

export function blankLike(weights) {
  return Object.fromEntries(Object.entries(weights).map(([key, w]) => [key, zeros(w.length)]));
}

// Reverse-mode tape. Residual branches and repeated token IDs accumulate
// into the same gradient buffer. Generation needs no tape or gradients.
export function run(weights, input, targets = null) {
  const T = input.length,
    vocab = weights.token.length / D;
  const invalid = (id) => !Number.isInteger(id) || id < 0 || id >= vocab;
  if (
    !T ||
    T > context ||
    input.some(invalid) ||
    (targets && (targets.length !== T || targets.some(invalid)))
  ) {
    throw new RangeError('입력과 정답의 토큰 번호 또는 길이를 확인해 주세요.');
  }
  const tape = targets ? [] : null;
  const gradients = targets ? blankLike(weights) : null;
  const tensor = (length) => ({ data: zeros(length), grad: targets ? zeros(length) : null });

  function embed() {
    const out = tensor(T * D);
    for (let t = 0; t < T; t++) {
      for (let j = 0; j < D; j++) {
        out.data[t * D + j] = weights.token[input[t] * D + j] + weights.position[t * D + j];
      }
    }
    tape?.push(() => {
      for (let t = 0; t < T; t++) {
        for (let j = 0; j < D; j++) {
          const grad = out.grad[t * D + j];
          gradients.token[input[t] * D + j] += grad;
          gradients.position[t * D + j] += grad;
        }
      }
    });
    return out;
  }

  function linear(x, key, width, size) {
    const out = tensor(T * size);
    const weight = weights[key + '.weight'] ?? weights[key],
      bias = weights[key + '.bias'];
    for (let t = 0; t < T; t++) {
      for (let o = 0; o < size; o++) {
        let v = bias ? bias[o] : 0;
        const row = o * width,
          start = t * width;
        for (let i = 0; i < width; i++) v += weight[row + i] * x.data[start + i];
        out.data[t * size + o] = v;
      }
    }
    tape?.push(() => {
      const dw = gradients[key + '.weight'] ?? gradients[key],
        db = gradients[key + '.bias'];
      for (let t = 0; t < T; t++) {
        for (let o = 0; o < size; o++) {
          const grad = out.grad[t * size + o];
          if (db) db[o] += grad;
          const row = o * width,
            start = t * width;
          for (let i = 0; i < width; i++) {
            dw[row + i] += grad * x.data[start + i];
            x.grad[start + i] += grad * weight[row + i];
          }
        }
      }
    });
    return out;
  }

  function normalize(x, key) {
    const out = tensor(T * D);
    const normalized = zeros(T * D),
      inverse = zeros(T);
    const weight = weights[key + '.weight'],
      bias = weights[key + '.bias'];
    for (let t = 0; t < T; t++) {
      const start = t * D;
      let mean = 0,
        variance = 0;
      for (let j = 0; j < D; j++) mean += x.data[start + j];
      mean /= D;
      for (let j = 0; j < D; j++) variance += (x.data[start + j] - mean) ** 2;
      inverse[t] = 1 / Math.sqrt(variance / D + 1e-5);
      for (let j = 0; j < D; j++) {
        normalized[start + j] = (x.data[start + j] - mean) * inverse[t];
        out.data[start + j] = weight[j] * normalized[start + j] + bias[j];
      }
    }
    tape?.push(() => {
      const dw = gradients[key + '.weight'],
        db = gradients[key + '.bias'];
      for (let t = 0; t < T; t++) {
        const start = t * D;
        let sum = 0,
          dot = 0;
        for (let j = 0; j < D; j++) {
          const g = out.grad[start + j],
            value = normalized[start + j];
          sum += g * weight[j];
          dot += g * weight[j] * value;
          dw[j] += g * value;
          db[j] += g;
        }
        for (let j = 0; j < D; j++) {
          const k = start + j;
          x.grad[k] += inverse[t] * (out.grad[k] * weight[j] - (sum + normalized[k] * dot) / D);
        }
      }
    });
    return out;
  }

  function add(a, b) {
    const out = tensor(a.data.length);
    for (let i = 0; i < out.data.length; i++) out.data[i] = a.data[i] + b.data[i];
    tape?.push(() => {
      for (let i = 0; i < out.data.length; i++) {
        a.grad[i] += out.grad[i];
        b.grad[i] += out.grad[i];
      }
    });
    return out;
  }

  function gelu(x) {
    // Same tanh approximation as torch.nn.functional.gelu(..., approximate="tanh").
    const out = tensor(x.data.length),
      scale = Math.sqrt(2 / Math.PI);
    const slope = tape ? zeros(x.data.length) : null;
    for (let i = 0; i < x.data.length; i++) {
      const v = x.data[i],
        cube = 0.044715 * v * v;
      const y = Math.tanh(scale * v * (1 + cube));
      out.data[i] = 0.5 * v * (1 + y);
      if (slope) slope[i] = 0.5 * (1 + y + v * (1 - y * y) * scale * (1 + 3 * cube));
    }
    tape?.push(() => {
      for (let i = 0; i < out.data.length; i++) x.grad[i] += out.grad[i] * slope[i];
    });
    return out;
  }

  function attention(qkv) {
    const out = tensor(T * D),
      prob = zeros(H * T * T),
      scale = 1 / Math.sqrt(headSize);
    const x = qkv.data;
    for (let h = 0; h < H; h++) {
      const offset = h * headSize;
      for (let t = 0; t < T; t++) {
        const row = (h * T + t) * T,
          q = t * 3 * D + offset;
        // Causal mask: future columns are never included, even in the denominator.
        let max = -Infinity,
          sum = 0;
        for (let s = 0; s <= t; s++) {
          const k = s * 3 * D + D + offset;
          let score = 0;
          for (let j = 0; j < headSize; j++) score += x[q + j] * x[k + j];
          prob[row + s] = score * scale;
          max = Math.max(max, prob[row + s]);
        }
        for (let s = 0; s <= t; s++) {
          prob[row + s] = Math.exp(prob[row + s] - max);
          sum += prob[row + s];
        }
        for (let s = 0; s <= t; s++) {
          const v = s * 3 * D + 2 * D + offset;
          const p = (prob[row + s] /= sum);
          for (let j = 0; j < headSize; j++) out.data[t * D + offset + j] += p * x[v + j];
        }
      }
    }
    tape?.push(() => {
      for (let h = 0; h < H; h++) {
        const offset = h * headSize;
        for (let t = 0; t < T; t++) {
          const row = (h * T + t) * T,
            q = t * 3 * D + offset,
            o = t * D + offset;
          for (let s = 0; s <= t; s++) {
            const k = s * 3 * D + D + offset,
              v = k + D,
              p = prob[row + s];
            // dscore_s = p_s * dOut dot (V_s - Out). Includes softmax cross-terms.
            let scoreGrad = 0;
            for (let j = 0; j < headSize; j++) {
              scoreGrad += out.grad[o + j] * (x[v + j] - out.data[o + j]);
              qkv.grad[v + j] += p * out.grad[o + j];
            }
            scoreGrad *= p * scale;
            for (let j = 0; j < headSize; j++) {
              qkv.grad[q + j] += scoreGrad * x[k + j];
              qkv.grad[k + j] += scoreGrad * x[q + j];
            }
          }
        }
      }
    });
    return out;
  }

  let x = embed();
  for (let i = 0; i < layers; i++) {
    const name = 'blocks.' + i + '.';
    const qkv = linear(normalize(x, name + 'ln1'), name + 'qkv', D, 3 * D);
    x = add(x, linear(attention(qkv), name + 'projection', D, D));
    const expanded = linear(normalize(x, name + 'ln2'), name + 'expand', D, hidden);
    x = add(x, linear(gelu(expanded), name + 'shrink', hidden, D));
  }
  const { data: logits, grad } = linear(normalize(x, 'final'), 'output', D, vocab);
  if (!targets) return { logits };
  let loss = 0;
  for (let t = 0; t < T; t++) {
    const start = t * vocab,
      label = start + targets[t];
    let max = -Infinity,
      sum = 0;
    for (let i = start; i < start + vocab; i++) max = Math.max(max, logits[i]);
    for (let i = start; i < start + vocab; i++) sum += grad[i] = Math.exp(logits[i] - max);
    loss += max - logits[label] + Math.log(sum);
    for (let i = start; i < start + vocab; i++) grad[i] /= T * sum;
    grad[label] -= 1 / T;
  }
  for (let i = tape.length - 1; i >= 0; i--) tape[i]();
  return { logits, loss: loss / T, gradients };
}

export function adam(weights, gradients, first, second, step) {
  const lr = 0.003,
    mScale = 1 / (1 - 0.9 ** step),
    vScale = 1 / (1 - 0.999 ** step);
  for (const [key, w] of Object.entries(weights)) {
    const m = first[key],
      v = second[key],
      grad = gradients[key];
    for (let i = 0; i < w.length; i++) {
      m[i] = 0.9 * m[i] + 0.1 * grad[i];
      v[i] = 0.999 * v[i] + 0.001 * grad[i] * grad[i];
      w[i] -= (lr * (m[i] * mScale)) / (Math.sqrt(v[i] * vScale) + 1e-8);
    }
  }
}
