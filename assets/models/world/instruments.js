// A ruled optical breadboard, patch leads and a live strip display.
// Use the same parts in both Three bundles without loading a second renderer.
export function installBench(T, scene, kit, slit = false) {
  const { box, material, cylinder } = kit;
  const start = scene.children.length;
  function texture(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    return [c.getContext('2d'), map];
  }
  const [g, mat] = texture(1536, 768);
  g.fillStyle = '#163647';
  g.fillRect(0, 0, 1536, 768);
  for (let i = 0; i < 768; i++) {
    g.fillStyle = 'rgba(170,215,240,' + (Math.sin(i * 437) + 1) * 0.035 + ')';
    g.fillRect(0, i, 1536, 1);
  }
  for (let i = 0; i < 1536; i += 32) {
    g.fillStyle = i % 160 ? '#284b58' : '#446573';
    g.fillRect(i, 0, 1, 768);
    g.fillRect(0, i, 1536, 1);
    g.fillStyle = '#bee0de';
    g.fillRect(i, 716, 2, i % 160 ? 12 : 24);
    if (!slit)
      for (let j = 32; j < 715; j += 64) {
        g.fillStyle = '#638291';
        g.beginPath();
        g.arc(i, j + 1, 5, 0, 7);
        g.fill();
        g.fillStyle = '#0b202a';
        g.beginPath();
        g.arc(i, j, 4, 0, 7);
        g.fill();
      }
  }
  g.lineWidth = 3;
  g.strokeStyle = '#64aaab';
  g.strokeRect(24, 24, 1488, 720);
  g.font = 'bold 23px monospace';
  g.fillStyle = '#abdddf';
  g.fillText(slit ? 'OPTICS    /    Q–01' : 'STUDIO    /    LAB', 54, 690);
  for (let i = 0; i < 13; i++) {
    g.fillStyle = '#ffb751';
    g.fillRect(1260 + i * 16, 666, 7, 24);
  }
  const deck = material(0xffffff, { map: mat, roughness: 0.48, metalness: 0.22 });
  const base = slit ? -0.365 : 0,
    W = slit ? 11.96 : 8.55,
    D = slit ? 4.3 : 4.8;
  box(0, base - 0.01, 0, W, 0.024, D, deck);
  const trim = material(0xa2b8cf, { metalness: 0.77, roughness: 0.32 });
  const graphite = material(0x122236, { metalness: 0.25 });
  function lit(color) {
    return material(color, { emissive: color, emissiveIntensity: 1.65 });
  }
  const ice = lit(0x38dac8),
    gold = lit(0xff8824);
  for (const side of [-1, 1]) {
    const x = side * (W / 2 - 0.52),
      z = -D / 2 + 0.51;
    box(x, base + 0.41, z, 0.86, 0.81, 0.84, graphite);
    box(x, base + 0.835, z, 0.88, 0.05, 0.84, trim);
    for (let i = 0; i < 6; i++) box(x - 0.31 + i * 0.125, base + 0.86, z, 0.06, 0.014, 0.53, graphite);
    for (let i = 0; i < 4; i++)
      box(x - 0.29 + i * 0.115, base + 0.64, z + 0.43, 0.071, 0.036, 0.024, i === 0 ? gold : ice);
    for (const dx of [-0.21, 0.21]) {
      const port = cylinder(x + dx, base + 0.33, z + 0.44, 0.134, 0.134, 0.105, trim);
      port.rotation.x = Math.PI / 2;
      const path = new T.CatmullRomCurve3(
        [
          [x + dx, base + 0.33, z + 0.47],
          [x + dx, base + 0.31, z + 0.76],
          [x + dx + 0.09 * side, base + 0.06, -0.48],
          [x + dx - 0.07 * side, base + 0.044, 0.24],
          [x + dx, base + 0.045, 1.15],
          [x + dx, base + 0.1, 1.47],
        ].map((p) => new T.Vector3(...p)),
      );
      scene.add(
        new T.Mesh(new T.TubeGeometry(path, 32, 0.034, 8), dx > 0 ? material(0xed8130) : material(0x29acb4)),
      );
      cylinder(x + dx, base + 0.09, 1.47, 0.082, 0.107, 0.16, trim);
    }
  }
  box(0, base - 0.11, D / 2, W * 0.89, 0.035, 0.033, ice);
  // A real rear service wall with backlit panels and two metrology racks.
  const [wall, wallMap] = texture(1536, 768);
  wall.fillStyle = '#172839';
  wall.fillRect(0, 0, 1536, 768);
  for (let x = 0; x < 1536; x += 128) {
    wall.fillStyle = '#0b1522';
    wall.fillRect(x, 0, 4, 768);
    wall.fillStyle = '#2b4052';
    wall.fillRect(x + 4, 0, 2, 768);
    for (const y of [118, 544])
      for (let j = 0; j < 6; j++) {
        wall.fillStyle = '#0a1522';
        wall.fillRect(x + 34, y + 7 * j, 64, 3);
      }
    for (const y of [20, 742, 177, 520])
      for (const dx of [16, 111]) {
        wall.fillStyle = '#45586a';
        wall.beginPath();
        wall.arc(x + dx, y, 2, 0, 7);
        wall.fill();
      }
  }
  const dark = material(0x0d1d2b, { roughness: 0.43, metalness: 0.35 });
  const bulkhead = material(0xffffff, { map: wallMap, roughness: 0.65 });
  const y0 = slit ? 1.65 : 1.12,
    z0 = slit ? -5.88 : -4.4;
  for (const x of [-15, 0, 15]) {
    box(x, y0, z0, 15, 7.5, 0.14, bulkhead);
    for (const y of [y0 + 2.81, y0 - 1.11]) {
      box(x, y, z0 + 0.09, 15, 0.16, 0.13, dark);
      box(x, y, z0 + 0.165, 14.85, 0.044, 0.025, ice);
    }
  }
  for (const x of [-5, 5]) {
    box(x, y0 - 0.84, z0 + 0.65, 3.4, 2.2, 1.25, dark);
    box(x, y0 + 0.29, z0 + 0.65, 3.49, 0.095, 1.3, trim);
    for (const dx of [-1.2, 1.2]) {
      box(x + dx, y0 + 1.43, z0 + 0.45, 0.1, 2.25, 0.18, trim);
      box(x + dx, y0 + 1.43, z0 + 0.56, 0.045, 2.12, 0.04, ice);
    }
    for (let i = 0; i < 3; i++) {
      const y = y0 + 0.68 + i * 0.73;
      box(x, y, z0 + 0.6, 2.15, 0.67, 0.83, graphite);
      box(x - 0.32, y, z0 + 1.025, 1.26, 0.47, 0.03, dark);
      for (let j = 0; j < 9; j++) {
        const h = 0.065 + (0.3 * (1 + Math.sin(j * 0.74 + i * 3))) / 2;
        box(x - 0.86 + j * 0.13, y - 0.18 + h / 2, z0 + 1.06, 0.077, h, 0.02, i === 1 ? gold : ice);
      }
      for (const dx of [0.59, 0.88]) {
        cylinder(x + dx, y, z0 + 1.06, 0.102, 0.102, 0.1, trim).rotation.x = Math.PI / 2;
      }
    }
  }
  if (!slit) {
    box(0, -3.27, 0, 28, 0.12, 24, bulkhead);
    box(0, -0.47, 2.05, 7.95, 0.48, 0.22, graphite);
    for (const x of [-3.76, 3.76]) box(x, -0.44, 2.18, 0.22, 0.16, 0.036, gold);
  }
  const [screen, map] = texture(1280, 124);
  const panel = box(0, base + 0.07, 1.78, 5.55, 0.14, 0.59, graphite);
  const signal = new T.Mesh(
    new T.PlaneGeometry(5.38, 0.53),
    new T.MeshBasicMaterial({ map, toneMapped: false }),
  );
  signal.rotation.x = -Math.PI / 2 + 0.36;
  signal.position.set(0, base + 0.197, 1.79);
  panel.rotation.x = 0.36;
  scene.add(signal);
  // Batch repeated hardware; preserve the moving teaching model as separate meshes.
  if (!slit) {
    const batches = new Map();
    for (const object of scene.children.slice(start)) {
      if (!object.isMesh || object === signal) continue;
      const id = object.geometry.uuid + object.material.uuid;
      if (!batches.has(id)) batches.set(id, []);
      batches.get(id).push(object);
    }
    for (const parts of batches.values()) {
      if (parts.length < 4) continue;
      const batch = new T.InstancedMesh(parts[0].geometry, parts[0].material, parts.length);
      parts.forEach((part, i) => {
        part.updateMatrix();
        batch.setMatrixAt(i, part.matrix);
        scene.remove(part);
      });
      batch.receiveShadow = batch.castShadow = true;
      scene.add(batch);
    }
  }
  let prev = '';
  return (title, values, mark = -1) => {
    const signature = title + '|' + values.join() + '|' + mark;
    if (prev === signature) return;
    prev = signature;
    screen.fillStyle = '#071727';
    screen.fillRect(0, 0, 1280, 124);
    screen.fillStyle = '#9df7e6';
    screen.font = 'bold 45px monospace';
    screen.fillText(title, 23, 78, 435);
    const dx = 770 / values.length;
    screen.shadowBlur = 13;
    screen.shadowColor = '#23edca';
    for (let i = 0; i < values.length; i++) {
      const h = 4 + Math.max(0, Math.min(1, values[i])) * 94;
      screen.fillStyle = i === mark ? '#ffb852' : '#54ebd0';
      screen.fillRect(485 + i * dx, 111 - h, dx * 0.83, h);
    }
    screen.shadowBlur = 0;
    map.needsUpdate = true;
  };
}
