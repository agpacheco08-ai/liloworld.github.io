const TEX = (() => {
  const cache = new Map();
  function mkCanvas(w, h, draw) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    return t;
  }

  function asfalto() {
    if (cache.has("asfalto")) return cache.get("asfalto");
    const map = mkCanvas(256, 256, (g, w, h) => {
      g.fillStyle = "#2b2e33";
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 4500; i++) {
        const v = 35 + ((Math.random() * 28) | 0);
        g.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
        g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
      g.fillStyle = "rgba(255,255,255,0.06)";
      g.fillRect(6, 0, 3, h);
      g.fillRect(w - 9, 0, 3, h);
    });
    const bump = mkCanvas(128, 128, (g, w, h) => {
      g.fillStyle = "#808080";
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2500; i++) {
        const v = 90 + ((Math.random() * 75) | 0);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
    });
    map.repeat.set(1, 22);
    bump.repeat.set(1, 22);
    const m = new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 0.03, roughness: 0.88, metalness: 0.05 });
    cache.set("asfalto", m);
    return m;
  }

  function calcada() {
    if (cache.has("calcada")) return cache.get("calcada");
    const map = mkCanvas(128, 128, (g, w, h) => {
      g.fillStyle = "#c7c2b8";
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1200; i++) {
        const v = 182 + ((Math.random() * 25) | 0);
        g.fillStyle = `rgb(${v},${v - 4},${v - 10})`;
        g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
      g.strokeStyle = "rgba(80,75,68,0.35)";
      g.lineWidth = 2;
      g.strokeRect(1, 1, w - 2, h - 2);
      g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
    });
    map.repeat.set(1, 6);
    const m = new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.02, roughness: 0.85, metalness: 0.02 });
    cache.set("calcada", m);
    return m;
  }

  function grama() {
    if (cache.has("grama")) return cache.get("grama");
    const map = mkCanvas(256, 256, (g, w, h) => {
      g.fillStyle = "#4d7c3e";
      g.fillRect(0, 0, w, h);
      const tons = ["#3f6b32", "#588b46", "#64964f", "#457237"];
      for (let i = 0; i < 5000; i++) {
        g.fillStyle = tons[(Math.random() * tons.length) | 0];
        g.fillRect(Math.random() * w, Math.random() * h, 3, 3);
      }
    });
    map.repeat.set(42, 42);
    const m = new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.04, roughness: 0.92, metalness: 0.0 });
    cache.set("grama", m);
    return m;
  }

  function fachada(hexCor, estilo = 0) {
    const key = `fach_${hexCor}_${estilo}`;
    if (cache.has(key)) return cache.get(key);
    const c = new THREE.Color(hexCor);
    const r = (c.r * 255) | 0, gr = (c.g * 255) | 0, b = (c.b * 255) | 0;
    const map = mkCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = `rgb(${r},${gr},${b})`;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 2000; i++) {
        const d = ((Math.random() * 18) | 0) - 9;
        ctx.fillStyle = `rgba(${Math.max(0, Math.min(255, r + d))},${Math.max(0, Math.min(255, gr + d))},${Math.max(0, Math.min(255, b + d))},0.35)`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 3, 2);
      }
      if (estilo === 1) {
        ctx.fillStyle = "rgba(0,0,0,0.08)";
        for (let y = 0; y < h; y += 16) ctx.fillRect(0, y, w, 2);
      } else if (estilo === 2) {
        ctx.fillStyle = "rgba(255,255,255,0.12)";
        for (let x = 0; x < w; x += 32) ctx.fillRect(x, 0, 3, h);
      }
    });
    const m = new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.025, roughness: 0.72, metalness: 0.06 });
    cache.set(key, m);
    return m;
  }

  function tecido(hexCor) {
    const key = `tec_${hexCor}`;
    if (cache.has(key)) return cache.get(key);
    const c = new THREE.Color(hexCor);
    const r = (c.r * 255) | 0, gr = (c.g * 255) | 0, b = (c.b * 255) | 0;
    const map = mkCanvas(64, 64, (ctx, w, h) => {
      ctx.fillStyle = `rgb(${r},${gr},${b})`;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);
      ctx.fillStyle = "rgba(0,0,0,0.07)";
      for (let x = 0; x < w; x += 4) ctx.fillRect(x, 0, 1, h);
    });
    const m = new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.008, roughness: 0.78, metalness: 0.02 });
    cache.set(key, m);
    return m;
  }

  function peleMat(hexCor) {
    const key = `pele_${hexCor}`;
    if (cache.has(key)) return cache.get(key);
    const m = new THREE.MeshStandardMaterial({
      color: hexCor,
      roughness: 0.56,
      metalness: 0.02
    });
    cache.set(key, m);
    return m;
  }

  function vidroAuto() {
    if (cache.has("vidroAuto")) return cache.get("vidroAuto");
    const m = new THREE.MeshStandardMaterial({
      color: 0x162636,
      roughness: 0.08,
      metalness: 0.85,
      transparent: true,
      opacity: 0.72
    });
    cache.set("vidroAuto", m);
    return m;
  }

  function vidroPredio(aceso = false) {
    const key = aceso ? "vidroPredAceso" : "vidroPred";
    if (cache.has(key)) return cache.get(key);
    const m = new THREE.MeshStandardMaterial({
      color: aceso ? 0xffe4a3 : 0x2b4b64,
      emissive: aceso ? 0xffb84d : 0x091520,
      emissiveIntensity: aceso ? 0.55 : 0.15,
      roughness: 0.12,
      metalness: 0.82
    });
    cache.set(key, m);
    return m;
  }

  return { asfalto, calcada, grama, fachada, tecido, peleMat, vidroAuto, vidroPredio };
})();
