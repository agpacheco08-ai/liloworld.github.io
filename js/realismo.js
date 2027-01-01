// LILO WORLD - realismo, física, customização e novos trabalhos
const R = THREE, SOLID = [];
const std = (color, o = {}) => new R.MeshStandardMaterial({ color, roughness: 0.7, ...o });
function put(g, geo, mat, x, y, z) {
  const m = new R.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true; g.add(m); return m;
}
const box = (g, w, h, d, mat, x, y, z) => put(g, new R.BoxGeometry(w, h, d), mat, x, y, z);
const ball = (g, r, mat, x, y, z) => put(g, new R.SphereGeometry(r, 16, 12), mat, x, y, z);
const tube = (g, a, b, h, mat, x, y, z) => put(g, new R.CylinderGeometry(a, b, h, 12), mat, x, y, z);
function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'));
  const t = new R.CanvasTexture(c); t.wrapS = t.wrapT = R.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}
const noise = (base, tones, rx, ry) => canvasTex(128, 128, x => {
  x.fillStyle = base; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 1800; i++) { x.fillStyle = tones[i % tones.length]; x.fillRect(Math.random() * 128, Math.random() * 128, 2, 3); }
}, rx, ry);

/* ---------- Pessoas ---------- */
createCharacterMesh = function (c, s = 1) {
  const g = new R.Group(), skin = std(c.skin), top = std(c.clothes), pants = std(c.pants || 0x23262d),
    hair = std(c.hair, { roughness: 0.9 }), white = std(0xf4f4f4), dark = std(0x17191d);
  const limb = (x, y, len, r, mat, end) => {
    const p = new R.Group(); p.position.set(x, y, 0); g.add(p);
    tube(p, r, r * 0.75, len, mat, 0, -len / 2, 0);
    if (end) box(p, 0.16, 0.1, 0.3, white, 0, -len - 0.02, 0.05); else ball(p, 0.065, skin, 0, -len - 0.03, 0);
    return p;
  };
  const u = g.userData = { ...c };
  u.leftLeg = limb(-0.11, 0.9, 0.82, 0.1, pants, true); u.rightLeg = limb(0.11, 0.9, 0.82, 0.1, pants, true);
  u.leftArm = limb(-0.29, 1.43, 0.56, 0.075, top); u.rightArm = limb(0.29, 1.43, 0.56, 0.075, top);
  tube(g, 0.23, 0.18, 0.6, top, 0, 1.2, 0).scale.z = 0.65;
  ball(g, 0.23, top, 0, 1.45, 0).scale.set(1.05, 0.45, 0.65);
  tube(g, 0.065, 0.07, 0.12, skin, 0, 1.55, 0);
  ball(g, 0.165, skin, 0, 1.72, 0).scale.y = 1.15;
  [-0.058, 0.058].forEach(x => { ball(g, 0.026, white, x, 1.74, 0.145); ball(g, 0.014, dark, x, 1.74, 0.17); box(g, 0.07, 0.014, 0.02, hair, x, 1.785, 0.158); });
  ball(g, 0.025, skin, 0, 1.7, 0.168);
  box(g, 0.065, 0.014, 0.01, std(0xa4534f), 0, 1.648, 0.152);
  ball(g, 0.182, hair, 0, 1.79, -0.028).scale.set(1.02, 0.85, 1.02);
  if ([1, 3, 5, 7].includes(c.id)) box(g, 0.32, 0.4, 0.1, hair, 0, 1.6, -0.13);
  const acc = c.acc || { cap: 'bone', glasses: 'oculos', headphones: 'fone' }[c.style];
  if (acc === 'bone' || acc === 'gorro') {
    ball(g, 0.19, std(acc === 'bone' ? 0x111111 : 0xc62828), 0, 1.85, -0.01).scale.y = 0.65;
    if (acc === 'bone') box(g, 0.2, 0.025, 0.15, dark, 0, 1.84, 0.2);
  }
  if (acc === 'oculos') { [-0.065, 0.065].forEach(x => box(g, 0.1, 0.055, 0.015, dark, x, 1.74, 0.19)); box(g, 0.04, 0.012, 0.01, dark, 0, 1.75, 0.19); }
  if (acc === 'fone') { [-0.19, 0.19].forEach(x => ball(g, 0.065, dark, x, 1.72, 0)); put(g, new R.TorusGeometry(0.19, 0.018, 8, 20, Math.PI), dark, 0, 1.76, 0); }
  if (c.bag) { const b = std(c.bag); box(g, 0.32, 0.4, 0.15, b, 0, 1.23, -0.23); box(g, 0.22, 0.16, 0.06, b, 0, 1.14, -0.32); }
  g.scale.setScalar(s); return g;
};

/* ---------- Carros ---------- */
createSimpleCar = function (color = 0xe53935) {
  const g = new R.Group(), paint = std(color, { metalness: 0.55, roughness: 0.22 }), dark = std(0x111317),
    glass = std(0x1c2c3c, { metalness: 0.9, roughness: 0.05 }), rim = std(0xd5d8dc, { metalness: 0.8, roughness: 0.25 });
  const shell = new R.Group(); g.add(shell);
  const side = (pts, w, mat) => {
    const sh = new R.Shape(); pts.forEach((p, i) => sh[i ? 'lineTo' : 'moveTo'](p[0], p[1]));
    const geo = new R.ExtrudeGeometry(sh, { depth: w, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3 });
    geo.translate(0, 0, -w / 2); geo.rotateY(-Math.PI / 2); put(shell, geo, mat, 0, 0, 0);
  };
  side([[-2.2, 0.4], [2.2, 0.4], [2.3, 0.65], [1.9, 0.85], [0.8, 1], [-1.6, 1.05], [-2.25, 0.95]], 1.85, paint);
  side([[-1.45, 1.05], [0.85, 1.02], [0.15, 1.5], [-0.85, 1.52]], 1.55, glass);
  box(shell, 1.5, 0.07, 1.05, paint, 0, 1.57, -0.35);
  [-0.65, 0.65].forEach(x => { box(shell, 0.4, 0.12, 0.06, std(0xffffee, { emissive: 0xffffaa }), x, 0.7, 2.32); box(shell, 0.45, 0.12, 0.06, std(0xff2222, { emissive: 0x880000 }), x, 0.82, -2.33); });
  g.userData = { isCar: true, speed: 0, shell, wheels: [], vel: new R.Vector3() };
  [[-1, 1.4], [1, 1.4], [-1, -1.4], [1, -1.4]].forEach(([x, z]) => {
    const w = new R.Group(); w.position.set(x, 0.42, z); g.add(w); g.userData.wheels.push(w);
    tube(w, 0.42, 0.42, 0.3, dark, 0, 0, 0).rotation.z = Math.PI / 2;
    tube(w, 0.26, 0.26, 0.32, rim, 0, 0, 0).rotation.z = Math.PI / 2;
    box(w, 0.34, 0.4, 0.07, dark, 0, 0, 0);
  });
  return g;
};

/* ---------- Cidade ---------- */
World.prototype.createGround = function () {
  put(this.scene, new R.PlaneGeometry(800, 800), std(0xffffff, { map: noise('#4f8f34', ['#66a843', '#3f7a29', '#80b84e'], 120, 120), roughness: 1 }), 0, 0, 0).rotation.x = -Math.PI / 2;
  const blade = new R.ConeGeometry(0.05, 0.45, 3); blade.translate(0, 0.2, 0);
  const inst = new R.InstancedMesh(blade, std(0x6db33f), 9000), o = new R.Object3D();
  const road = v => [-100, -50, 0, 50, 100].some(r => Math.abs(v - r) < 10);
  for (let i = 0; i < 9000; i++) {
    let x, z; do { x = Utils.rand(-75, 75); z = Utils.rand(-75, 75); } while (road(x) || road(z));
    o.position.set(x, 0, z); o.rotation.set(Utils.rand(-.3, .3), Utils.rand(0, 6), 0); o.scale.setScalar(Utils.rand(.6, 1.4)); o.updateMatrix(); inst.setMatrixAt(i, o.matrix);
  }
  this.scene.add(inst);
};
World.prototype.addRoad = function (x, z, w, d) {
  const h = w > d, len = h ? w : d;
  box(this.scene, w + (h ? 0 : 6), 0.1, d + (h ? 6 : 0), std(0xffffff, { map: noise('#b9b6b0', ['#a9a6a0', '#c9c6c0'], w / 3, d / 3) }), x, 0.04, z);
  box(this.scene, w, 0.14, d, std(0xffffff, { map: noise('#3b3d41', ['#333539', '#46484c'], w / 5, d / 5) }), x, 0.05, z);
  const paint = std(0xeeeeee);
  for (let t = -len / 2 + 3; t < len / 2; t += 7) box(this.scene, h ? 3 : 0.22, 0.01, h ? 0.22 : 3, paint, x + (h ? t : 0), 0.125, z + (h ? 0 : t));
};
World.prototype.addBuilding = function (x, z, w, h, d, color) {
  if ([-100, -50, 0, 50, 100].some(r => Math.abs(x - r) < w / 2 + 6 || Math.abs(z - r) < d / 2 + 6)) {
    x = Math.floor(x / 50) * 50 + 25; z = Math.floor(z / 50) * 50 + 25; // tira o prédio de cima da rua
    if (SOLID.some(s => s.w && Math.abs(s.x - x) < 9 && Math.abs(s.z - z) < 9)) return;
  }
  const brick = Math.random() < 0.3, wall = brick ? '#a65f45' : '#' + color.toString(16).padStart(6, '0');
  const face = span => std(0xffffff, { metalness: 0.25, roughness: 0.4, map: canvasTex(128, 128, c => {
    c.fillStyle = wall; c.fillRect(0, 0, 128, 128);
    const gr = c.createLinearGradient(0, 20, 128, 110); gr.addColorStop(0, '#bfe0f5'); gr.addColorStop(1, '#2c4a68');
    c.fillStyle = '#4a4f57'; c.fillRect(14, 18, 100, 92); c.fillStyle = gr; c.fillRect(19, 23, 90, 82);
    c.fillStyle = '#4a4f57'; c.fillRect(62, 23, 4, 82); c.fillStyle = '#ddd'; c.fillRect(8, 110, 112, 7);
  }, Math.round(span / 3), Math.round(h / 3.5)) });
  const roof = std(0x777b80), a = face(d), b = face(w), g = this.scene;
  box(g, w, h, d, [a, a, roof, roof, b, b], x, h / 2, z);
  box(g, w + 0.6, 0.5, d + 0.6, std(0xdedede), x, h, z);
  box(g, w + 0.3, 3.2, d + 0.3, std(0x39434f, { metalness: 0.6, roughness: 0.2 }), x, 1.6, z);
  box(g, w * 0.35, 1.8, d * 0.35, roof, x, h + 1, z);
  SOLID.push({ x, z, w: w / 2 + 0.3, d: d / 2 + 0.3 });
};
World.prototype.addTree = function (x, z) {
  const g = new R.Group(), bark = std(0x6b4a32, { roughness: 1 });
  tube(g, 0.22, 0.4, 3.6, bark, 0, 1.8, 0);
  const greens = [0x3f7d2c, 0x549636, 0x6aaa3f].map(c => std(c, { flatShading: true, roughness: 1 }));
  for (let i = 0; i < 9; i++) put(g, new R.IcosahedronGeometry(Utils.rand(0.9, 1.5), 1), greens[i % 3], Utils.rand(-1.6, 1.6), Utils.rand(3.6, 6), Utils.rand(-1.6, 1.6));
  g.position.set(x, 0, z); this.scene.add(g); SOLID.push({ x, z, r: 0.45 });
};
World.prototype.addStreetLight = function (x, z) {
  const g = new R.Group(), metal = std(0x3a3f46, { metalness: 0.7, roughness: 0.35 });
  tube(g, 0.09, 0.15, 6.5, metal, 0, 3.25, 0); box(g, 1.3, 0.1, 0.1, metal, 0.6, 6.5, 0);
  box(g, 0.55, 0.16, 0.3, std(0xfff4d0, { emissive: 0x998855 }), 1.3, 6.44, 0);
  g.position.set(x, 0, z); this.scene.add(g); SOLID.push({ x, z, r: 0.25, pole: g });
};

/* ---------- Física ---------- */
function collide(pos, radius) {
  let hit = null;
  for (const s of SOLID) {
    if (s.down) continue;
    const dx = pos.x - s.x, dz = pos.z - s.z;
    if (s.r) {
      const d = Math.hypot(dx, dz), min = s.r + radius;
      if (d < min && d > 0) { pos.x = s.x + dx / d * min; pos.z = s.z + dz / d * min; hit = s; }
    } else {
      const px = s.w + radius - Math.abs(dx), pz = s.d + radius - Math.abs(dz);
      if (px > 0 && pz > 0) { if (px < pz) pos.x += px * Math.sign(dx); else pos.z += pz * Math.sign(dz); hit = s; }
    }
  }
  return hit;
}
const walk = Player.prototype.update;
Player.prototype.update = function (dt) { walk.call(this, dt); if (!this.inVehicle) collide(this.mesh.position, 0.4); };
Player.prototype.updateVehicle = function (dt) {
  const car = this.inVehicle, u = car.userData, k = this.keys, j = this.joystick;
  const gas = (k.KeyW || k.ArrowUp || j.y < -0.2) ? 1 : (k.KeyS || k.ArrowDown || j.y > 0.2) ? -1 : 0;
  const steer = (k.KeyA || k.ArrowLeft || j.x < -0.2) ? 1 : (k.KeyD || k.ArrowRight || j.x > 0.2) ? -1 : 0;
  u.speed = Utils.clamp(u.speed + gas * (gas * u.speed < 0 ? 32 : 14) * dt - u.speed * 0.45 * dt, -10, 32);
  car.rotation.y += steer * Utils.clamp(u.speed / 9, -1, 1) * 1.7 * dt;
  const want = new R.Vector3(Math.sin(car.rotation.y), 0, Math.cos(car.rotation.y)).multiplyScalar(u.speed);
  u.vel.lerp(want, Math.min(1, dt * (k.Space ? 1.5 : 6))); // aderência dos pneus / derrapagem
  car.position.addScaledVector(u.vel, dt);
  const hit = collide(car.position, 1.6);
  if (hit) {
    if (hit.pole && Math.abs(u.speed) > 12) { hit.down = true; hit.pole.rotation.z = -Math.sign(u.vel.x || 1) * 1.4; u.speed *= 0.6; }
    else { u.speed *= -0.3; u.vel.multiplyScalar(-0.3); }
  }
  vehicles.cars.forEach(o => {
    const d = o.position.clone().sub(car.position), l = d.length();
    if (o !== car && l < 3.2 && l > 0) { d.divideScalar(l); o.userData.vel.addScaledVector(d, Math.abs(u.speed) * 0.7); o.position.addScaledVector(d, 3.2 - l); u.speed *= 0.6; }
  });
  npcs.npcs.forEach(n => { const d = n.position.clone().sub(car.position); if (d.length() < 2.6) n.position.addScaledVector(d.setY(0).normalize(), 0.5); });
  car.position.x = Utils.clamp(car.position.x, -190, 190); car.position.z = Utils.clamp(car.position.z, -190, 190);
  u.shell.rotation.z = R.MathUtils.lerp(u.shell.rotation.z, steer * u.speed * 0.003, 0.1);
  u.wheels.forEach((w, i) => { w.rotation.order = 'YXZ'; w.rotation.x += u.speed * dt / 0.42; if (i < 2) w.rotation.y = steer * 0.4; });
  this.mesh.position.copy(car.position);
  this.camera.position.lerp(car.position.clone().add(new R.Vector3(-Math.sin(car.rotation.y) * 9, 4.2, -Math.cos(car.rotation.y) * 9)), 1 - Math.pow(0.02, dt));
  this.camera.lookAt(car.position.x, 1.2, car.position.z);
};
VehicleSystem.prototype.update = function (dt) {
  this.cars.forEach(c => {
    if (player.inVehicle === c) return;
    c.position.addScaledVector(c.userData.vel, dt); c.userData.vel.multiplyScalar(Math.pow(0.08, dt)); collide(c.position, 1.6);
  });
};
const walkNpcs = NPCSystem.prototype.update;
NPCSystem.prototype.update = function (dt) {
  walkNpcs.call(this, dt);
  this.npcs.forEach(n => { if (collide(n.position, 0.35)) n.userData.target.set(n.position.x + Utils.rand(-20, 20), 0, n.position.z + Utils.rand(-20, 20)); });
};

/* ---------- Trabalhos ---------- */
[['chef', 'Chef de cozinha', 'Prepare pratos no café', 340, '👨‍🍳'], ['barista', 'Barista', 'Sirva cafés aos clientes', 230, '☕'],
 ['doctor', 'Médico', 'Atenda pacientes', 620, '🩺'], ['firefighter', 'Bombeiro', 'Apague incêndios', 540, '🚒'],
 ['builder', 'Pedreiro', 'Ajude a construir um prédio', 360, '🏗️'], ['teacher', 'Professor', 'Dê uma aula', 400, '📚'],
 ['bus', 'Motorista de ônibus', 'Cumpra a rota da cidade', 390, '🚌'], ['gardener', 'Jardineiro', 'Cuide das praças', 210, '🌳'],
 ['vet', 'Veterinário', 'Cuide dos animais', 480, '🐶'], ['programmer', 'Programador', 'Entregue um aplicativo', 580, '💻']
].forEach(([id, name, desc, pay, icon]) => JOBS.push({ id, name, desc, pay, icon, duration: 40 }));

/* ---------- Tela de personagem ---------- */
UI.prototype.setupCharacterSelect = function () {};
window.addEventListener('DOMContentLoaded', () => {
  const pick = { id: 0, clothes: 0x111111, pants: 0x23262d, acc: '', bag: 0, car: 0xe53935 };
  const data = () => ({ ...CHARACTERS[pick.id], ...pick });
  const grid = document.getElementById('avatar-grid'), title = document.querySelector('.panel-header');
  const colors = list => list.map(c => [c, '#' + c.toString(16).padStart(6, '0')]);
  const tabs = {
    roupas: ['Escolha sua roupa:', [['Blusa', 'clothes', colors([0x111111, 0x1a237e, 0xc62828, 0x2e7d32, 0xf2f2f2, 0xe91e63, 0xff8f00, 0x00838f])], ['Calça', 'pants', colors([0x23262d, 0x2f4f7f, 0x8d7b5a, 0x6b6f76])]]],
    acessorios: ['Escolha um acessório:', [['', 'acc', [['nenhum', '🚫'], ['bone', '🧢'], ['gorro', '🎿'], ['oculos', '🕶️'], ['fone', '🎧']]]]],
    mochilas: ['Escolha sua mochila:', [['', 'bag', [[0, '🚫'], ...colors([0x222222, 0x1565c0, 0xc62828, 0x2e7d32, 0x8e24aa])]]]],
    veiculos: ['Escolha a cor do seu carro:', [['', 'car', colors([0xe53935, 0x1e88e5, 0xf5f5f5, 0x111111, 0xffb300, 0x43a047])]]]
  };
  let thumbs;
  function show(tab) {
    grid.innerHTML = '';
    title.textContent = tab === 'personagens' ? '👤 Escolha seu personagem:' : tabs[tab][0];
    const add = (html, bg, on, click) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'avatar-item' + (on ? ' selected' : ''); b.innerHTML = html; b.style.background = bg;
      b.onclick = () => { click(); updatePreview(data()); show(tab); }; grid.appendChild(b);
    };
    if (tab === 'personagens') CHARACTERS.forEach((c, i) => add(thumbs ? `<img src="${thumbs[i]}" alt="${c.name}" style="width:100%;height:100%">` : c.name, '#31588a', pick.id === i, () => { pick.id = i; pick.clothes = c.clothes; }));
    else tabs[tab][1].forEach(([label, key, opts]) => opts.forEach(([val, look]) =>
      add(look[0] === '#' ? `<small style="color:#fff;text-shadow:0 0 3px #000">${label}</small>` : look, look[0] === '#' ? look : '#31588a', pick[key] === val, () => { pick[key] = val; })));
  }
  document.querySelectorAll('.side-tab').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.side-tab').forEach(x => x.classList.toggle('active', x === b)); show(b.dataset.tab);
  }));
  const row = document.querySelector('.customize-row'); if (row) row.style.display = 'none';
  document.getElementById('btn-confirm').addEventListener('click', () => {
    Events.emit('start-game', { ...data(), name: document.getElementById('player-name').value || 'Jogador', nick: document.getElementById('player-nick').value });
    setTimeout(() => { // carro escolhido aparece ao lado do jogador
      const car = createSimpleCar(pick.car); car.position.set(4, 0, 14); scene.add(car); vehicles.cars.push(car);
    }, 1500);
  });
  show('personagens');
  setTimeout(() => { // miniaturas 3D dos personagens
    try {
      const r = new R.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(128, 128);
      const cam = new R.PerspectiveCamera(30, 1, 0.1, 10); cam.position.set(0, 1.68, 1.4);
      thumbs = CHARACTERS.map(c => { const s = new R.Scene(); s.add(new R.HemisphereLight(0xffffff, 0x556677, 1.2), createCharacterMesh(c)); r.render(s, cam); return r.domElement.toDataURL(); });
      r.dispose(); show('personagens');
    } catch (e) { console.warn(e); }
  }, 200);
});
