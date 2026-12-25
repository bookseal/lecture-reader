// One GPU context for the entire book. All placements are in model space.
import * as T from '../models/life-atlas/three.js';
const axis = new T.Vector3(0, 1, 0);
const tmp = new T.Group(),
  dir = new T.Vector3(),
  color = new T.Color();
const colors = new Map();
function hue(c) {
  if (!colors.has(c)) colors.set(c, new T.Color(c));
  return colors.get(c);
}
function texture(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'));
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
function paintDeck(g) {
  g.fillStyle = '#102638';
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 1024; i++) {
    g.fillStyle = 'rgba(150,210,240,' + (0.03 + 0.03 * Math.sin(i * 393)) + ')';
    g.fillRect(0, i, 1024, 1);
  }
  for (let i = 0; i < 1024; i += 32) {
    g.fillStyle = i % 256 ? '#294657' : '#43718a';
    g.fillRect(i, 0, 1, 1024);
    g.fillRect(0, i, 1024, 1);
    for (let j = 0; j < 1024; j += 128)
      if (i % 128 === 0) {
        g.fillStyle = '#070e1b';
        g.fillRect(i - 3, j - 3, 6, 6);
        g.fillStyle = '#91adbf';
        g.fillRect(i - 2, j + 3, 5, 1);
      }
  }
}
// One fabric panel of the folding umbrella. Reuse its vertices for all
// eight sections instead of rebuilding hundreds of short cylinders per frame.
function canopyPanel() {
  const panel = new T.SphereGeometry(1, 12, 12, 0, Math.PI / 4, 0, Math.PI / 2);
  const pos = panel.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const edge = Math.sin(Math.PI * panel.getAttribute('uv').getX(i));
    pos.setY(i, y + 0.16 * edge * (1 - y) ** 3);
  }
  panel.computeVertexNormals();
  return panel;
}
export function createStudio() {
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'low-power', alpha: false });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(35, 1, 0.08, 100);
  const metal = new T.MeshStandardMaterial({ metalness: 0.32, roughness: 0.39 });
  const neon = new T.MeshBasicMaterial();
  const shapes = {
    canopy: canopyPanel(),
    speck: new T.SphereGeometry(1, 6, 4),
    box: new T.RoundedBoxGeometry(1, 1, 1, 1, 0.045),
    orb: new T.SphereGeometry(1, 22, 14),
    rod: new T.CylinderGeometry(1, 1, 1, 12),
    cone: new T.CylinderGeometry(0, 1, 1, 20),
    wire: new T.TorusGeometry(1, 0.008, 6, 56),
    ring: new T.TorusGeometry(1, 0.054, 8, 48),
    disk: new T.CylinderGeometry(1, 1, 1, 48),
  };
  const buffers = new Map(),
    sprites = [],
    labels = new Map();
  let spriteIndex = 0;
  // Reuse instance buffers for moving points, beams and fittings.
  function mesh(shape, c, x, y, z, w, h, d, lit = false, rx = 0, ry = 0, rz = 0, quaternion) {
    if (!Number.isFinite(x + y + z + w + h + d + rx + ry + rz) || w <= 0 || h <= 0 || d <= 0) return;
    const id = shape + lit;
    let pool = buffers.get(id);
    if (!pool) {
      pool = { batches: [], count: 0 };
      buffers.set(id, pool);
    }
    const index = pool.count++,
      slot = index % 512,
      n = index >> 9;
    let object = pool.batches[n];
    if (!object) {
      object = new T.InstancedMesh(shapes[shape], lit ? neon : metal, 512);
      object.frustumCulled = false;
      scene.add(object);
      pool.batches.push(object);
    }
    tmp.position.set(x, y, z);
    tmp.scale.set(w, h, d);
    if (quaternion) tmp.quaternion.copy(quaternion);
    else tmp.rotation.set(rx, ry, rz);
    tmp.updateMatrix();
    object.setMatrixAt(slot, tmp.matrix);
    object.setColorAt(slot, hue(c));
  }
  const box = (...args) => mesh('box', ...args);
  const ball = (c, x, y, z, r, lit = false) => mesh(r < 0.044 ? 'speck' : 'orb', c, x, y, z, r, r, r, lit);
  const ring = (c, x, y, z, r, lit = false, rx = 0, ry = 0) => mesh('ring', c, x, y, z, r, r, r, lit, rx, ry);
  const q = new T.Quaternion();
  function rod(c, x, y, z, a, b, d, r = 0.02, lit = false, cone = false) {
    dir.set(a - x, b - y, d - z);
    const length = dir.length();
    if (length < 0.0001) return;
    q.setFromUnitVectors(axis, dir.normalize());
    mesh(cone ? 'cone' : 'rod', c, (x + a) / 2, (y + b) / 2, (z + d) / 2, r, length, r, lit, 0, 0, 0, q);
  }
  const halo = texture(128, 128, (g) => {
    const glow = g.createRadialGradient(64, 64, 1, 64, 64, 64);
    glow.addColorStop(0, '#fff');
    glow.addColorStop(0.19, '#ffffff89');
    glow.addColorStop(0.52, '#ffffff20');
    glow.addColorStop(1, '#ffffff00');
    g.fillStyle = glow;
    g.fillRect(0, 0, 128, 128);
  });
  function sprite(map, c, x, y, z, w, h, alpha, order) {
    let o = sprites[spriteIndex++];
    if (!o) {
      o = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false }));
      scene.add(o);
      sprites.push(o);
    }
    o.visible = true;
    o.material.map = map;
    o.material.opacity = alpha;
    o.material.color.copy(hue(c));
    o.material.depthTest = order === 1;
    o.renderOrder = order;
    o.position.set(x, y, z);
    o.scale.set(w, h, 1);
  }
  const glow = (c, x, y, z, r, alpha = 0.6) => sprite(halo, c, x, y, z, r, r, alpha, 1);
  function text(str, x, y, z, size = 0.33, c = '#f0fbff', limit = 9) {
    if (!str) return;
    const key = str + '|' + c;
    let map = labels.get(key);
    if (!map) {
      const font = 'bold 48px system-ui, sans-serif';
      const g = document.createElement('canvas').getContext('2d');
      g.font = font;
      map = texture(Math.min(3000, Math.ceil(g.measureText(str).width) + 30), 70, (ctx) => {
        ctx.fillStyle = '#041221ee';
        ctx.beginPath();
        ctx.roundRect(0, 0, ctx.canvas.width, 70, 13);
        ctx.fill();
        ctx.fillStyle = c;
        ctx.font = font;
        ctx.textBaseline = 'middle';
        ctx.fillText(str, 15, 34, ctx.canvas.width - 30);
      });
    } else labels.delete(key);
    labels.set(key, map);
    const aspect = map.image.width / 70,
      h = Math.min(size, limit / aspect);
    sprite(map, '#fff', x, y, z, h * aspect, h, 1, 3);
  }
  scene.add(new T.HemisphereLight(0xc5edff, 0x4c6a94, 1.38));
  const sun = new T.DirectionalLight(0xffedce, 2.2),
    rim = new T.DirectionalLight(0x5cccff, 3.6);
  sun.position.set(-4, 7, 4);
  rim.position.set(4, 2, -6);
  scene.add(sun, rim);
  scene.background = new T.Color('#071723');
  const grid = texture(1024, 1024, paintDeck);
  grid.wrapS = grid.wrapT = T.RepeatWrapping;
  grid.repeat.set(4, 4);
  grid.anisotropy = 4;
  const deck = new T.Mesh(
    new T.PlaneGeometry(42, 42),
    new T.MeshStandardMaterial({ map: grid, metalness: 0.14, roughness: 0.72 }),
  );
  deck.rotation.x = -Math.PI / 2;
  scene.add(deck);
  // Dynamic faces for the irregular solids in the illustrations.
  const geo = new T.BufferGeometry();
  const faces = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
  faces.frustumCulled = false;
  scene.add(faces);
  let vertex = 0,
    capacity = 0;
  function surface(points, z, depth, tint) {
    const vec = points.map(([x, y]) => new T.Vector2(x, y));
    if (vec.length < 3) return;
    const triangles = T.ShapeUtils.triangulateShape(vec, []);
    const need = vertex + triangles.length * 3 + vec.length * 6;
    if (need > capacity) {
      capacity = Math.max(8192, need * 2);
      geo.dispose();
      for (const name of ['position', 'color']) {
        const old = geo.getAttribute(name);
        const data = new Float32Array(capacity * 3);
        if (old) data.set(old.array);
        geo.setAttribute(name, new T.Float32BufferAttribute(data, 3));
      }
    }
    const pos = geo.getAttribute('position'),
      colors = geo.getAttribute('color'),
      rgb = hue(tint);
    function put(i, offset, shade) {
      pos.setXYZ(vertex, vec[i].x, vec[i].y, z + offset);
      colors.setXYZ(vertex++, rgb.r * shade, rgb.g * shade, rgb.b * shade);
    }
    for (const face of triangles) for (const i of face) put(i, 0, 1);
    for (let i = 0; i < vec.length; i++) {
      const j = (i + 1) % vec.length;
      put(i, 0, 0.75);
      put(j, 0, 0.75);
      put(j, -depth, 0.32);
      put(i, 0, 0.75);
      put(i, -depth, 0.32);
      put(j, -depth, 0.32);
    }
  }
  const kit = { surface, mesh, box, ball, ring, rod, text, glow };
  function render(ctx, view, paint) {
    const { width: w, height: h } = ctx.canvas;
    if (!w || !h) return;
    if (renderer.domElement.width !== w || renderer.domElement.height !== h) renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const dist = 13 * view.zoom;
    camera.fov = (2 * Math.atan(Math.max(2.84, 5.85 / camera.aspect) / 13) * 180) / Math.PI;
    camera.updateProjectionMatrix();
    const { yaw, pitch } = view;
    camera.position.set(
      dist * Math.sin(yaw) * Math.cos(pitch),
      dist * Math.sin(pitch),
      dist * Math.cos(yaw) * Math.cos(pitch),
    );
    camera.lookAt(0, 0, 0);
    for (const p of buffers.values()) p.count = 0;
    vertex = 0;
    spriteIndex = 0;
    deck.position.y = -view.floor - 0.26;
    paint(kit);
    for (const pool of buffers.values())
      pool.batches.forEach((object, i) => {
        object.count = Math.max(0, Math.min(512, pool.count - i * 512));
        object.visible = !!object.count;
        if (object.count) {
          object.instanceMatrix.needsUpdate = true;
          object.instanceColor.needsUpdate = true;
        }
      });
    for (let i = spriteIndex; i < sprites.length; i++) sprites[i].visible = false;
    geo.setDrawRange(0, vertex);
    faces.visible = vertex > 0;
    if (vertex) {
      geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
    }
    renderer.render(scene, camera);
    ctx.drawImage(renderer.domElement, 0, 0);
    while (labels.size > 180) {
      const [key, map] = labels.entries().next().value;
      map.dispose();
      labels.delete(key);
    }
  }
  return { render, canvas: renderer.domElement };
}
