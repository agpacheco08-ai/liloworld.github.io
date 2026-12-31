// LILO WORLD - Main
let scene, camera, renderer, player, world, npcs, vehicles, jobs, multiplayer, ui;
let previewScene, previewCamera, previewRenderer, previewChar;
let clock;
let selectedCharData = typeof CHARACTERS !== 'undefined' ? CHARACTERS[0] : null;

function initPreview() {
  const canvas = document.getElementById('char-preview');
  if (!canvas || !window.THREE) {
    console.warn('Preview canvas or THREE not ready');
    return;
  }

  previewScene = new THREE.Scene();
  previewScene.background = null;

  const w = canvas.clientWidth || 300;
  const h = canvas.clientHeight || 400;
  previewCamera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100);
  previewCamera.position.set(0, 1.55, 4.2);
  previewCamera.lookAt(0, 1.15, 0);

  previewRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  previewRenderer.setSize(w, h, false);
  previewRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  previewRenderer.shadowMap.enabled = true;

  const light = new THREE.DirectionalLight(0xffffff, 1.05);
  light.position.set(3, 6, 4);
  light.castShadow = true;
  previewScene.add(light);
  previewScene.add(new THREE.AmbientLight(0xffffff, 0.5));
  previewScene.add(new THREE.HemisphereLight(0x87CEEB, 0x445533, 0.4));

  const plat = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.15, 0.12, 32),
    new THREE.MeshStandardMaterial({ color: 0x00bcd4, metalness: 0.55, roughness: 0.3 })
  );
  plat.position.y = 0.04;
  previewScene.add(plat);

  if (typeof createCharacterMesh === 'function' && CHARACTERS) {
    updatePreview(CHARACTERS[0]);
  }

  function animatePreview() {
    requestAnimationFrame(animatePreview);
    if (previewChar) previewChar.rotation.y += 0.01;
    if (previewRenderer && previewScene && previewCamera) {
      previewRenderer.render(previewScene, previewCamera);
    }
  }
  animatePreview();

  window.addEventListener('resize', () => {
    if (!canvas.clientWidth) return;
    previewCamera.aspect = canvas.clientWidth / canvas.clientHeight;
    previewCamera.updateProjectionMatrix();
    previewRenderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  });
}

function updatePreview(charData) {
  if (!previewScene || !charData) return;
  if (previewChar) previewScene.remove(previewChar);
  previewChar = createCharacterMesh(charData, 1.1);
  previewChar.position.y = 0.08;
  previewScene.add(previewChar);
  selectedCharData = charData;
}

function setupInitialMenu() {
  const grid = document.getElementById('avatar-grid');
  let selectedIdx = 0;
  let selectedColor = 0x111111;

  if (grid && grid.children.length === 0 && typeof CHARACTERS !== 'undefined') {
    const icons = ['👦','👧','🧑','👩','🧔','👱‍♀️','😎','🎧'];
    CHARACTERS.forEach((char, i) => {
      const div = document.createElement('div');
      div.className = 'avatar-item' + (i === 0 ? ' selected' : '');
      div.dataset.id = i;
      div.textContent = icons[i] || '👤';
      div.title = char.name;
      div.addEventListener('click', () => {
        document.querySelectorAll('.avatar-item').forEach(el => el.classList.remove('selected'));
        div.classList.add('selected');
        selectedIdx = i;
        const data = { ...CHARACTERS[i], clothes: selectedColor || CHARACTERS[i].clothes };
        updatePreview(data);
      });
      grid.appendChild(div);
    });
  }

  document.querySelectorAll('.color-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      const hex = btn.dataset.color;
      selectedColor = parseInt(hex.replace('#', '0x'));
      if (typeof CHARACTERS !== 'undefined') {
        const data = { ...CHARACTERS[selectedIdx], clothes: selectedColor };
        updatePreview(data);
      }
    });
  });

  const confirmBtn = document.getElementById('btn-confirm');
  if (confirmBtn) {
    confirmBtn.addEventListener('click', () => {
      const name = (document.getElementById('player-name')?.value || 'Jogador').trim();
      const nick = (document.getElementById('player-nick')?.value || '').trim();
      const baseChar = selectedCharData || (typeof CHARACTERS !== 'undefined' ? CHARACTERS[0] : {});
      const charData = {
        ...baseChar,
        name,
        nick
      };
      startGame(charData);
    });
  }
}

function startGame(charData) {
  console.log('[Lilo] startGame', charData);
  var sel = document.getElementById('character-select');
  var load = document.getElementById('loading');
  var game = document.getElementById('game');
  if (sel) { sel.classList.add('hidden'); sel.style.display = 'none'; }
  if (load) { load.classList.remove('hidden'); load.style.display = 'flex'; }

  setTimeout(function() {
    if (load) { load.classList.add('hidden'); load.style.display = 'none'; }
    if (game) { game.classList.remove('hidden'); game.style.display = 'block'; }
    try {
      initGame(charData);
    } catch (err) {
      console.error('[Lilo] initGame error', err);
      var box = document.getElementById('error-box');
      if (box) {
        box.style.display = 'block';
        box.textContent = 'Erro ao iniciar 3D: ' + err.message + '. Tente no Chrome.';
      }
      if (game) { game.classList.remove('hidden'); game.style.display = 'block'; }
    }
  }, 1200);
}

function initGame(charData) {
  const canvas = document.getElementById('game-canvas');
  if (!canvas || !window.THREE) {
    alert('Erro: Three.js não carregou. Recarregue a página.');
    return;
  }

  clock = new THREE.Clock();
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 500);
  camera.position.set(0, 5, 15);

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  try {
    world = new World(scene);
    world.build();
  } catch (e) {
    console.error('Erro ao criar mundo:', e);
  }

  player = new Player(scene, camera, charData);
  player.mesh.userData = { ...charData };

  vehicles = new VehicleSystem(scene);
  npcs = new NPCSystem(scene);
  jobs = new JobSystem(player);
  multiplayer = new Multiplayer(player, scene);
  ui = new UI(player, jobs, vehicles);

  Events.emit('money', player.money);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  animate();
  Events.emit('mission', 'Bem-vindo a Lilo World! WASD ou joystick para mover. E / ✋ para carros.');
}

function animate() {
  requestAnimationFrame(animate);
  if (!clock) return;
  const dt = Math.min(clock.getDelta(), 0.05);

  if (player) player.update(dt);
  if (npcs) npcs.update(dt);
  if (vehicles) vehicles.update(dt);
  if (multiplayer) multiplayer.update(dt);

  updateMinimap();
  if (renderer && scene && camera) renderer.render(scene, camera);
}

function updateMinimap() {
  const canvas = document.getElementById('minimap-canvas');
  if (!canvas || !player) return;
  const ctx = canvas.getContext('2d');
  const size = 140;
  if (canvas.width !== size) { canvas.width = size; canvas.height = size; }

  ctx.fillStyle = '#1a3a5c';
  ctx.beginPath();
  ctx.arc(size/2, size/2, size/2, 0, Math.PI*2);
  ctx.fill();

  ctx.strokeStyle = '#555';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, size/2); ctx.lineTo(size, size/2);
  ctx.moveTo(size/2, 0); ctx.lineTo(size/2, size);
  ctx.stroke();

  ctx.fillStyle = '#00e676';
  ctx.beginPath();
  ctx.arc(size/2, size/2, 5, 0, Math.PI*2);
  ctx.fill();

  const angle = player.mesh.rotation.y;
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(size/2, size/2);
  ctx.lineTo(size/2 + Math.sin(angle)*12, size/2 - Math.cos(angle)*12);
  ctx.stroke();
}

window.addEventListener('DOMContentLoaded', () => {
  setupInitialMenu();

  setTimeout(() => {
    try {
      initPreview();
    } catch (e) {
      console.error('Erro no preview:', e);
    }
  }, 100);

  Events.on('preview-char', updatePreview);
  Events.on('start-game', startGame);

  console.log('%c🌍 LILO WORLD', 'font-size:18px;color:#00e676;font-weight:bold');
  console.log('WASD mover | Shift correr | E entrar/sair veículo | Mouse olhar');
});
