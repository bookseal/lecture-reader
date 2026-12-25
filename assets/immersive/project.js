// Reconstruct the current model, using the animated SVG as the source of coordinates.
// Do not rasterize the diagram. Each ball, slab, label and wire has its own 3D position.
import { prop } from './props.js';
const ice = '#68ecdc',
  gold = '#ffc06b',
  white = '#e0edff',
  navy = '#19374e';
const colors = new Map();
function paint(raw) {
  if (!raw || raw === 'none' || raw === 'transparent') return null;
  if (colors.has(raw)) return colors.get(raw);
  const channels = raw.match(/\d+/g);
  let tint = ice;
  if (channels?.length >= 3) {
    const [r, g, b] = channels.map(Number);
    tint =
      r > g + 16 && r > b + 5
        ? r > g + 68
          ? '#ff8769'
          : gold
        : b > r + 24 && b > g + 8
          ? '#79b5ff'
          : g > r + 15 && g > b + 9
            ? '#6defb6'
            : r > 210 && b > 185
              ? '#adc9d4'
              : Math.max(r, g, b) - Math.min(r, g, b) < 14
                ? '#9fb8cc'
                : ice;
  }
  colors.set(raw, tint);
  return tint;
}
function tube(k, a, b, z, c, r, dash = 0, phase = 0) {
  const [x, y] = a,
    [X, Y] = b;
  if (!dash) {
    k.rod(c, x, y, z, X, Y, z, r, true);
    return;
  }
  const length = Math.hypot(X - x, Y - y);
  for (let t = (-phase % dash) - dash; t < length; t += dash) {
    const lo = Math.max(0, t) / length,
      hi = Math.min(length, t + dash * 0.56) / length;
    if (hi > lo)
      k.rod(c, x + (X - x) * lo, y + (Y - y) * lo, z, x + (X - x) * hi, y + (Y - y) * hi, z, r, true);
  }
}
function pathPoints(el, point) {
  const d = el.getAttribute('d') || '';
  if (el.localName === 'line')
    return [
      [point(el.x1.animVal.value, el.y1.animVal.value), point(el.x2.animVal.value, el.y2.animVal.value)],
    ];
  if (el.points) return [[...el.points].map((p) => point(p.x, p.y))];
  // Move commands are pen lifts. Never join disconnected traces across a graph.
  const length = el.getTotalLength();
  if (!length) return [];
  const n = /^M[-.\d, ]+L[-.\d, ]+$/i.test(d) ? 1 : Math.min(208, Math.max(6, Math.ceil(length / 3)));
  const paths = [[]];
  for (let i = 0; i <= n; i++) {
    const p = el.getPointAtLength((length * i) / n);
    if (i && Math.hypot(p.x - last.x, p.y - last.y) > (length / n) * 1.2) paths.push([]);
    paths.at(-1).push(point(p.x, p.y));
    var last = p;
  }
  return paths;
}
const symbols = new Map();
function symbol(name) {
  if (symbols.has(name)) return symbols.get(name);
  const original = document.getElementById('atlas-' + name);
  if (!original) return null;
  const copy = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  copy.setAttribute('viewBox', original.getAttribute('viewBox') || '0 0 64 64');
  copy.style.cssText =
    'position:fixed;left:0;top:0;width:64px;height:64px;opacity:0;pointer-events:none;z-index:-1';
  copy.setAttribute('aria-hidden', 'true');
  for (const child of original.children) copy.append(child.cloneNode(true));
  document.body.append(copy);
  symbols.set(name, copy);
  return copy;
}
// The picture opens like a pop-up book. Only stage the illustrations whose
// original motion is too small to see in the strip. Lab measurements, axes,
// moving trajectories and the final complete diagram keep their coordinates.
function entrance(v, x, y, node, width, height) {
  const u = v.storyTime;
  if (!v.popup || v.saved || v.game || u >= 0.94 || width > 7 || height > 3.5) return 1;
  let page;
  const first = v.pair?.dataset.ch === '1' && v.pair.dataset.n === '1';
  if (y < -1.43 && node.localName === 'text') page = 3;
  else if (first && v.episode === 2 && v.el.dataset.kind === 'example') {
    page = (y < 0.12 ? 2 : 0) + (x > -1.05 ? 1 : 0);
  } else if (first && v.episode === 6 && v.el.dataset.kind === 'example') {
    page = x > 0 ? 0 : node.localName === 'circle' ? 2 : 1;
  } else {
    page = x < -2.18 ? 0 : x < 0.04 ? 1 : x < 2.13 ? 2 : 3;
  }
  if (!page) return 1;
  return Math.max(0, Math.min(1, (u - page * 0.29 + 0.15) / 0.15));
}
export function project(k, v, placement) {
  const svg = v.el,
    { width: w, height: h, x: ox, y: oy } = svg.viewBox.baseVal;
  if (!w || !h) return;
  const matrix = svg.getScreenCTM()?.inverse();
  if (!matrix || !Number.isFinite(matrix.a)) return;
  const scale = placement ? placement.d / w : Math.min(9.8 / w, 4.12 / h);
  const X = (x) => (x - ox - w / 2) * scale,
    Y = (y) => (oy + h / 2 - y) * scale;
  const objects = svg.querySelectorAll('line,path,polygon,polyline,circle,ellipse,rect,use,text');
  let index = 0;
  for (const node of objects) {
    if (node.closest('defs,clipPath,marker,symbol,mask,[hidden]')) continue;
    const css = getComputedStyle(node);
    if (css.display === 'none' || css.visibility === 'hidden') continue;
    let opacity = +css.opacity;
    for (let p = node.parentElement; p && p !== svg; p = p.parentElement)
      if (p.hasAttribute('opacity')) opacity *= +p.getAttribute('opacity');
    if (opacity < 0.06) continue;
    const m = node.getScreenCTM();
    if (!m) continue;
    const t = matrix.multiply(m);
    let lift = 0;
    const point = (x, y) => {
      const a = X(x * t.a + y * t.c + t.e),
        b = Y(x * t.b + y * t.d + t.f);
      if (!placement) return [a, b + lift];
      const { cx, cy, angle } = placement;
      return [cx + a * Math.cos(angle) - b * Math.sin(angle), cy + a * Math.sin(angle) + b * Math.cos(angle)];
    };
    const z = placement
      ? placement.z + 0.009 * index++
      : Math.min(0.54, (0.7 * index++) / objects.length) - 0.22;
    const measure = scale * Math.hypot(t.a, t.b);
    const dim = opacity < 0.5;
    const color = (c) => (dim ? '#56849b' : paint(c));
    const fill = css.fill === 'none' ? null : color(css.fill),
      stroke = css.stroke === 'none' ? null : color(css.stroke);
    const c = stroke || fill || v.accent;
    const r = Math.max(0.009, Math.min(0.098, parseFloat(css.strokeWidth) * measure * 0.47));
    const box = node.getBBox(),
      [x, initialY] = point(box.x + box.width / 2, box.y + box.height / 2);
    const width = box.width * measure,
      height = box.height * scale * Math.hypot(t.c, t.d);
    const f = entrance(v, x, initialY, node, width, height);
    if (!f) continue;
    if (f < 1) {
      lift = -0.72 * (1 - f) ** 2 + 0.13 * Math.sin(Math.PI * f);
      if (node.localName === 'use' || node.localName === 'rect')
        k.glow(gold, x, initialY + lift, z + 0.18, 1.65, Math.sin(Math.PI * f) * 0.52);
    }
    const y = initialY + lift;
    const angle = (placement?.angle || 0) - Math.atan2(t.b, t.a);
    const animated = !!node.querySelector('animateMotion');
    switch (node.localName) {
      case 'use': {
        const name = node.href.baseVal.split('#atlas-')[1];
        if (!name || name.startsWith('place-')) break;
        const [cx, cy] = point(
          node.x.animVal.value + node.width.animVal.value / 2,
          node.y.animVal.value + node.height.animVal.value / 2,
        );
        const d = measure * node.width.animVal.value;
        if (!placement && !prop(k, name, cx, cy, z, d, angle)) {
          const el = symbol(name);
          if (el) project(k, { el, accent: v.accent }, { cx, cy, z, d, angle });
        }
        break;
      }
      case 'text': {
        const str = node.textContent.trim();
        if (!str) break;
        if (v.missing === node) {
          k.ring(gold, x, y, z + 0.26, 0.35, true);
          k.glow(gold, x, y, z + 0.25, 1.5);
          k.text('?', x, y, z + 0.37, 0.62, gold);
          break;
        }
        const size = Math.max(0.22, Math.min(0.52, parseFloat(css.fontSize) * measure * 1.26));
        k.text(
          str,
          x,
          y,
          z + 0.25,
          size,
          dim ? '#91a5ba' : fill === gold ? gold : white,
          Math.min(9.5, Math.max(0.62, width * 1.12 + 0.08)),
        );
        break;
      }
      case 'circle':
      case 'ellipse': {
        if (!width || !height) break;
        const mark = animated ? gold : fill || c;
        const radius = Math.min(width, height) / 2;
        if (fill) {
          const depth = radius > 0.45 ? 0.095 : Math.min(0.24, radius);
          k.mesh(
            'orb',
            mark,
            x,
            y,
            z - depth * 0.48,
            width / 2,
            height / 2,
            depth,
            animated || radius < 0.082,
            0,
            0,
            angle,
          );
          if (animated || (radius < 0.17 && objects.length < 80))
            k.glow(mark, x, y, z + depth, Math.max(0.34, radius * 7), 0.5);
          if (animated) {
            k.ring(white, x, y, z + depth, 0.22, true);
            k.glow(gold, x, y, z + depth + 0.01, 1.52, 0.73);
          }
        }
        if (stroke || !fill)
          k.mesh('ring', c, x, y, z + 0.02, width / 2, height / 2, Math.min(0.42, radius), true, 0, 0, angle);
        break;
      }
      case 'rect': {
        if (!width || !height || (width >= w * scale * 0.98 && height > h * scale * 0.9)) break;
        const slim = Math.min(width, height) < 0.18;
        const depth = Math.min(0.62, 0.05 + Math.min(width, height) * 0.5);
        const selected = v.episode === 9 && node.getAttribute('fill') === '#e0eee8';
        const base = selected ? '#12745f' : !slim && fill === '#adc9d4' ? navy : fill;
        if (fill) k.box(base, x, y, z - depth / 2, width, height, depth, slim, 0, 0, angle);
        if (!slim) {
          const edge = selected ? '#73ffcd' : stroke || fill || ice;
          if (selected) {
            k.glow(edge, x, y, z + 0.01, width * 1.3, 0.48);
            k.box(edge, x, y - height / 2 - 0.12, z, width * 0.65, 0.09, 0.08, true);
          }
          const rail = Math.min(0.05, height * 0.08);
          for (const side of [-1, 1]) {
            const dy = side * (height - rail) * 0.5;
            k.box(
              edge,
              x - dy * Math.sin(angle),
              y + dy * Math.cos(angle),
              z + 0.008,
              width,
              rail,
              0.025,
              true,
              0,
              0,
              angle,
            );
          }
          if (stroke || !fill)
            for (const side of [-1, 1]) {
              const dx = side * width * 0.5;
              k.box(
                edge,
                x + dx * Math.cos(angle),
                y + dx * Math.sin(angle),
                z + 0.008,
                rail,
                height,
                0.025,
                true,
                0,
                0,
                angle,
              );
            }
        }
        break;
      }
      default: {
        const paths = pathPoints(node, point),
          closed = node.localName === 'polygon' || /z\s*$/i.test(node.getAttribute('d') || '');
        const dash =
          css.strokeDasharray === 'none' ? 0 : Math.max(0.12, parseFloat(css.strokeDasharray) * measure * 2);
        const offset = parseFloat(css.strokeDashoffset) * measure;
        for (const list of paths) {
          if (fill && list.length >= 3 && node.localName !== 'polyline')
            k.surface(list, z, 0.11, fill === '#adc9d4' ? navy : fill);
          if (!stroke && !closed && list.length > 2) continue;
          if (closed) list.push(list[0]);
          let distance = offset;
          for (let i = 1; i < list.length; i++) {
            tube(k, list[i - 1], list[i], z + 0.014, c, r, dash, distance);
            distance += Math.hypot(list[i][0] - list[i - 1][0], list[i][1] - list[i - 1][1]);
          }
        }
        if (css.markerEnd !== 'none') {
          const line = paths.at(-1),
            a = line?.at(-2),
            b = line?.at(-1);
          if (a && b) {
            const len = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
            k.rod(
              c,
              b[0] + (0.19 * (a[0] - b[0])) / len,
              b[1] + (0.19 * (a[1] - b[1])) / len,
              z,
              ...b,
              z,
              0.084,
              true,
              true,
            );
          }
        }
      }
    }
  }
}
