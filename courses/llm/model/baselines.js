// Two one-hot inputs, two possible outputs. Each row of the weight
// matrix predicts one row of the conditional distribution.
export function compare(prefix, rain, updates) {
  const rows = [
    [rain, 4 - rain],
    [1, 3],
  ];
  const weights = [
    [0, 0],
    [0, 0],
  ];
  const predict = (row) => {
    const scores = row.map((x) => Math.exp(x));
    const total = scores[0] + scores[1];
    return scores.map((x) => x / total);
  };
  for (let step = 0; step < updates; step++) {
    weights.forEach((row, i) => {
      const p = predict(row);
      // Gradient of mean cross-entropy across all eight examples.
      for (let j = 0; j < 2; j++) row[j] -= (4 * p[j] - rows[i][j]) / 8;
    });
  }
  return { counts: rows[prefix], probabilities: predict(weights[prefix]) };
}
