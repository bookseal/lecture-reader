import { iso, slabOf, cylinder, cameraOf } from './iso.js';
const defaultView = { origin: [328, 310], scale: 1.68, azimuth: 59, elevation: 29 };
const round = (n) => Math.round(n * 100) / 100;
const make = (tag, attrs = {}) => {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  return node;
};
const paints = {
  ink: ['#354662', '#233650', '#17283e', '#101c32', '#0a1427'],
  steel: ['#c7d8e4', '#8aa5be', '#617e98', '#4d647f', '#314962'],
  chalk: ['#fff9df', '#eee4ca', '#cec6af', '#b4a995', '#998e77'],
  gold: ['#ffda80', '#ffb643', '#ea8c21', '#d67518', '#ae4e0c'],
  blue: ['#91bdff', '#537dec', '#4169c6', '#304b9c', '#1e3477'],
  mint: ['#8ff4db', '#42d4b3', '#2ab89b', '#148577', '#0d665c'],
  red: ['#ffa69a', '#fe7862', '#de4e48', '#b5363e', '#8d2535'],
  glass: ['#cbfcff', '#a1efff', '#7cd3eb', '#70a9cf', '#4593b8'],
};
const faceCol = (c) => (c === 'ink' ? '#17253b' : paints[c]?.[0] || c);
export function bench(svg, view = defaultView) {
  const point = (a) => iso(a, view).map(round);
  let parent = svg,
    count = 0;
  const groups = new Map();
  const put = (tag, attrs) => {
    const el = make(tag, attrs);
    parent.append(el);
    return el;
  };
  function paint(shape, c) {
    const colors = paints[c];
    if (!colors) throw new Error('Missing material ' + c);
    count++;
    const before = parent;
    parent = put('g', { 'data-part': c, opacity: c === 'glass' ? 0.39 : 1 });
    put('path', { d: shape.fill, fill: colors[4] });
    shape.shades.forEach((d, i) => {
      if (d) put('path', { d, fill: colors[4 - i] });
    });
    put('path', { d: shape.top, fill: colors[0] });
    if (shape.bevel)
      put('path', { d: shape.bevel, fill: 'none', stroke: '#fff', 'stroke-width': 0.9, opacity: 0.55 });
    put('path', { d: shape.outline, fill: 'none', stroke: '#0a1936', 'stroke-width': 0.9, opacity: 0.65 });
    parent = before;
  }
  const cam = cameraOf(view);
  function label(kind, x, y, z, text, size = 10, color = 'ink') {
    const [u, v] = point([x, y, z]);
    const { sinA: a, cosA: b, sinE: e, cosE: h, k } = cam;
    const axes = { text: [a, b * e, 0, h], label: [1, 0, 0, 1], stamp: [a, b * e, -b, a * e] };
    const el = put('text', {
      transform: 'matrix(' + [...axes[kind].map((n) => round(n * k)), u, v].join(' ') + ')',
      'font-size': size,
      'text-anchor': 'middle',
      'dominant-baseline': 'central',
      'font-weight': 750,
      fill: faceCol(color),
    });
    el.textContent = text;
  }
  const g = {
    box(x, y, z, w, d, h, c = 'steel', r = 1.2) {
      const plan = { x: x - w / 2, y: y - d / 2, w, d, r: Math.min(w / 2, d / 2, r) };
      paint(slabOf(plan, z, h, view, 4, Math.min(0.7, plan.r)), c);
    },
    cyl(x, y, z, r, h, c = 'steel') {
      paint(cylinder(x, y, r, z, h, view, 32, Math.min(0.5, r / 4)), c);
    },
    line(from, to, w = 0.8, c = 'ink') {
      const [x1, y1] = point(from),
        [x2, y2] = point(to);
      put('line', {
        x1,
        y1,
        x2,
        y2,
        stroke: faceCol(c),
        'stroke-width': w * cam.k,
        'stroke-linecap': 'round',
      });
    },
    rod(from, to, r, c = 'steel') {
      const colors = paints[c];
      count++;
      const [x1, y1] = point(from),
        [x2, y2] = point(to);
      const length = Math.hypot(x2 - x1, y2 - y1);
      for (const [k, dy, b] of [
        [1, 0, 4],
        [0.82, -0.08, 2],
        [0.42, -0.34, 1],
        [0.16, -0.48, 0],
      ]) {
        const offset = dy * r * cam.k;
        put('line', {
          x1: 0,
          y1: offset,
          x2: length,
          y2: offset,
          stroke: colors[b],
          'stroke-width': r * 2 * k * cam.k,
          'stroke-linecap': 'round',
          transform:
            'translate(' + x1 + ' ' + y1 + ') rotate(' + (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI + ')',
        });
      }
    },
    bolt(x, y, z, r = 2) {
      g.cyl(x, y, z, r, 1.2, 'steel');
      g.line([x - r * 0.64, y, z + 1.2], [x + r * 0.64, y, z + 1.2], 0.5);
    },
    feet(x, y, z = 0) {
      for (const j of [-y, y])
        for (const i of [-x, x]) {
          g.cyl(i, j, z, 7, 3, 'ink');
          g.cyl(i, j, z + 3, 6, 2, 'steel');
        }
    },
    wheel(x, y, z, r, d, c = 'steel') {
      const colors = paints[c];
      const prev = parent;
      const { sinA: a, cosA: b, sinE: e, cosE: h, k } = cam;
      const disk = (dy, radius, fill) => {
        const [u, v] = point([x, y + dy, z]);
        put('circle', {
          r: radius,
          cx: 0,
          cy: 0,
          fill,
          stroke: '#15253d',
          'stroke-width': 0.5,
          transform: 'matrix(' + [a * k, b * e * k, 0, h * k, u, v].join(' ') + ')',
        });
      };
      for (let i = 0; i <= 4; i++) disk(d * (i / 4 - 0.5), r, colors[3]);
      disk(d / 2, r, colors[0]);
      disk(d / 2, r * 0.8, colors[4]);
      const p = [x, y + d / 2, z];
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3;
        g.line(p, [x + Math.cos(angle) * r * 0.8, p[1], z + Math.sin(angle) * r * 0.8], r * 0.12, c);
      }
      disk(d / 2, r * 0.35, colors[1]);
      disk(d / 2, r * 0.16, paints.steel[0]);
      parent = prev;
      count += 9;
    },
    text: (...args) => label('text', ...args),
    label: (...args) => label('label', ...args),
    stamp: (...args) => label('stamp', ...args),
    group(id, draw) {
      if (groups.has(id)) throw Error('Duplicate ' + id);
      const prev = parent;
      parent = put('g', { 'data-mechanism': id });
      groups.set(id, parent);
      draw();
      parent = prev;
    },
    move(id, x = 0, y = 0, z = 0, angle = 0, pivot = [0, 0, 0]) {
      const [u, v] = point([x, y, z]);
      const [cx, cy] = point(pivot);
      groups
        .get(id)
        .setAttribute(
          'transform',
          'translate(' +
            (u - view.origin[0]) +
            ' ' +
            (v - view.origin[1]) +
            ') rotate(' +
            round(angle) +
            ' ' +
            cx +
            ' ' +
            cy +
            ')',
        );
    },
    fade(id, opacity) {
      groups.get(id).setAttribute('opacity', Math.min(1, Math.max(0, opacity)));
    },
    get count() {
      return count;
    },
  };
  return g;
}
