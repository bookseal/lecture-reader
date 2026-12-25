// Fraunhofer intensity, relative to the ideal constructive maximum.
export function density(u, wavelength, separation, mode, optics = {}) {
  const x = u * 0.015;
  const sinTheta = x / Math.hypot(optics.lengthM ?? 1.5, x);
  const phase = Math.PI * sinTheta / (wavelength * 1e-9);
  const beta = (optics.widthMM ?? .08) * .001 * phase;
  const envelope = beta === 0 ? 1 : (Math.sin(beta) / beta) ** 2;
  return mode === 'both'
    ? envelope * (1 + (optics.visibility ?? 1) * Math.cos(2 * separation * .001 * phase + (optics.offset ?? 0) * Math.PI / 180)) / 2
    : envelope;
}

export function makeSampler(wavelength, separation, mode, optics = {}) {
  return function sample() {
    let u;
    do {
      u = 2 * Math.random() - 1;
    } while (Math.random() >= density(u, wavelength, separation, mode, optics));
    // Vertical jitter separates individual dots in the 1D experiment.
    return [u, (Math.random() + Math.random() - 1) * 0.93];
  };
}

export function profile(svg, wavelength, separation, mode, hits = [], optics = {}) {
  const width = Math.max(250, Math.round(svg.getBoundingClientRect().width) || 360);
  const left = 6, right = width - 6, top = 11, bottom = 73;
  const plotWidth = right - left;
  const bins = new Uint32Array(Math.min(100, Math.floor(plotWidth / 4)));
  for (const [u] of hits) {
    bins[Math.min(bins.length - 1, Math.max(0, Math.floor((u + 1) * bins.length / 2)))]++;
  }

  const samples = Array.from({length: 513}, (_, i) =>
    density(i / 256 - 1, wavelength, separation, mode, optics));
  // Trapezoidal mean converts expected density to counts per detector bin.
  const mean = (samples.reduce((sum, v) => sum + v, 0) - (samples[0] + samples[512]) / 2) / 512;
  const expectedPeak = hits.length / (bins.length * mean);
  const scale = Math.max(expectedPeak, ...bins, 1);
  const y = intensity => bottom - intensity * (bottom - top);
  const curve = samples.map((v, i) => (i ? 'L' : 'M') +
    (left + plotWidth * i / 512).toFixed(2) + ',' +
    y(v * (hits.length ? expectedPeak / scale : 1)).toFixed(2)).join('');
  const barWidth = plotWidth / bins.length;
  const bars = Array.from(bins, (count, i) => count ?
    '<rect x="' + (left + i * barWidth).toFixed(2) + '" y="' + y(count / scale).toFixed(2) +
    '" width="' + (barWidth - 0.65).toFixed(2) + '" height="' + (bottom - y(count / scale)).toFixed(2) + '"/>' : '').join('');
  const marker=left+plotWidth*((optics.probe??0)+15)/30;
  svg.setAttribute('viewBox', '0 0 ' + width + ' 95');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', '검출 위치 분포. 실선은 이론 분포, 막대는 누적 검출 ' + hits.length + '회의 분포입니다.');
  svg.innerHTML = '<g stroke="#889da8" stroke-opacity=".23" stroke-dasharray="2 4">' +
    '<path d="M' + left + ' 42H' + right + ' M' + width/2 + ' 6V' + bottom + '"/></g>' +
    '<g fill="#aebdcc" opacity=".65">' + bars + '</g>' +
    '<path d="' + curve + '" fill="none" stroke="#62dfcc" stroke-width="1.8" stroke-linejoin="round"/>' +
    '<path d="M' + left + ' ' + bottom + 'H' + right + '" stroke="#748994" opacity=".65"/>' +
    '<path stroke="#ffbf61" stroke-width="1.6" d="M'+marker+' 6V73"/>'+
    '<g fill="#b8c9cb" font-family="system-ui,sans-serif" font-size="11">' +
    '<text x="' + left + '" y="90">−15 mm</text><text x="50%" y="90" text-anchor="middle">0</text>' +
    '<text x="' + right + '" y="90" text-anchor="end">+15 mm</text></g>';
}
