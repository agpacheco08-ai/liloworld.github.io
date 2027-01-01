// Mundo / Cidade procedural estilo da 2ª imagem
class World {
  constructor(scene) {
    this.scene = scene;
    this.buildings = [];
    this.trees = [];
    this.roads = [];
    this.lights = [];
    this.size = 400; // cidade grande
  }

  build() {
    this.createSky();
    this.createGround();
    this.createRoads();
    this.createBuildings();
    this.createTrees();
    this.createStreetLights();
    this.createCafe();
    this.createBillboard();
    this.createParkedCars();
  }

  createSky() {
    // Céu azul claro
    this.scene.background = new THREE.Color(0x87CEEB);
    this.scene.fog = new THREE.Fog(0x87CEEB, 80, 350);

    // Sol
    const sunLight = new THREE.DirectionalLight(0xfff5e6, 1.1);
    sunLight.position.set(60, 100, 40);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 300;
    sunLight.shadow.camera.left = -120;
    sunLight.shadow.camera.right = 120;
    sunLight.shadow.camera.top = 120;
    sunLight.shadow.camera.bottom = -120;
    this.scene.add(sunLight);

    // Luz ambiente
    const ambient = new THREE.AmbientLight(0x88aacc, 0.45);
    this.scene.add(ambient);

    // Hemisphere
    const hemi = new THREE.HemisphereLight(0x87CEEB, 0x445533, 0.35);
    this.scene.add(hemi);
  }

  createGround() {
    // Grama
    const groundGeo = new THREE.PlaneGeometry(this.size * 2, this.size * 2);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x4caf50,
      roughness: 0.9
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Calçadas principais
    this.addSidewalk(-40, 0, 80, 12);
    this.addSidewalk(40, 0, 80, 12);
    this.addSidewalk(0, -40, 12, 80);
    this.addSidewalk(0, 40, 12, 80);
  }

  addSidewalk(x, z, w, d) {
    const geo = new THREE.BoxGeometry(w, 0.15, d);
    const mat = new THREE.MeshStandardMaterial({ color: 0xb0b0b0, roughness: 0.85 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, 0.08, z);
    mesh.receiveShadow = true;
    this.scene.add(mesh);
  }

  createRoads() {
    // Avenida principal horizontal
    this.addRoad(0, 0, 300, 14);
    // Avenida vertical
    this.addRoad(0, 0, 14, 300);
    // Ruas secundárias
    for (let i = -2; i <= 2; i++) {
      if (i === 0) continue;
      this.addRoad(i * 50, 0, 200, 10);
      this.addRoad(0, i * 50, 10, 200);
    }
  }

  addRoad(x, z, w, d) {
    const geo = new THREE.BoxGeometry(w, 0.12, d);
    const mat = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.7 });
    const road = new THREE.Mesh(geo, mat);
    road.position.set(x, 0.06, z);
    road.receiveShadow = true;
    this.scene.add(road);
    this.roads.push(road);

    // Faixa central
    if (w > d) {
      const line = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.9, 0.13, 0.3),
        new THREE.MeshBasicMaterial({ color: 0xffff00 })
      );
      line.position.set(x, 0.07, z);
      this.scene.add(line);
    } else {
      const line = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 0.13, d * 0.9),
        new THREE.MeshBasicMaterial({ color: 0xffff00 })
      );
      line.position.set(x, 0.07, z);
      this.scene.add(line);
    }
  }

  createBuildings() {
    const styles = [
      { color: 0xffffff, windows: 0x88ccff, height: [15, 35] },
      { color: 0xe8e8e8, windows: 0x4488cc, height: [20, 45] },
      { color: 0xd0d8e0, windows: 0x66aadd, height: [12, 28] },
      { color: 0xf5f5f5, windows: 0x99bbdd, height: [25, 55] },
      { color: 0xc8d0d8, windows: 0x5577aa, height: [18, 40] }
    ];

    // Grid de prédios
    for (let gx = -3; gx <= 3; gx++) {
      for (let gz = -3; gz <= 3; gz++) {
        if (Math.abs(gx) < 1 && Math.abs(gz) < 1) continue; // centro livre
        if (Math.random() < 0.25) continue; // alguns vazios

        const style = Utils.choice(styles);
        const h = Utils.rand(style.height[0], style.height[1]);
        const w = Utils.rand(10, 18);
        const d = Utils.rand(10, 18);
        const x = gx * 55 + Utils.rand(-8, 8);
        const z = gz * 55 + Utils.rand(-8, 8);

        this.addBuilding(x, z, w, h, d, style.color, style.windows);
      }
    }
  }

  addBuilding(x, z, w, h, d, color, windowColor) {
    const group = new THREE.Group();

    // Estrutura principal
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.1 })
    );
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Janelas
    const winMat = new THREE.MeshStandardMaterial({
      color: windowColor,
      emissive: windowColor,
      emissiveIntensity: 0.15,
      metalness: 0.4,
      roughness: 0.3
    });

    const floors = Math.floor(h / 3.5);
    const cols = Math.floor(w / 2.8);

    for (let f = 1; f < floors; f++) {
      for (let c = 0; c < cols; c++) {
        // Frente
        const win = new THREE.Mesh(
          new THREE.PlaneGeometry(1.6, 2.2),
          winMat
        );
        win.position.set(
          -w / 2 + 2 + c * 2.6,
          f * 3.5,
          d / 2 + 0.05
        );
        group.add(win);

        // Costas
        const win2 = win.clone();
        win2.position.z = -d / 2 - 0.05;
        win2.rotation.y = Math.PI;
        group.add(win2);
      }
    }

    // Topo
    if (Math.random() > 0.5) {
      const top = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.7, 2, d * 0.7),
        new THREE.MeshStandardMaterial({ color: 0x555555 })
      );
      top.position.y = h + 1;
      group.add(top);
    }

    group.position.set(x, 0, z);
    this.scene.add(group);
    this.buildings.push(group);
  }

  createTrees() {
    for (let i = 0; i < 80; i++) {
      const x = Utils.rand(-180, 180);
      const z = Utils.rand(-180, 180);
      // Evita o centro das avenidas
      if (Math.abs(x) < 12 || Math.abs(z) < 12) continue;
      if (Math.abs(x) < 25 && Math.abs(z) < 25) continue;

      this.addTree(x, z);
    }
  }

  addTree(x, z) {
    const group = new THREE.Group();

    // Tronco
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.45, 3.5, 8),
      new THREE.MeshStandardMaterial({ color: 0x5d4037, roughness: 0.9 })
    );
    trunk.position.y = 1.75;
    trunk.castShadow = true;
    group.add(trunk);

    // Copa
    const leaves = new THREE.Mesh(
      new THREE.SphereGeometry(Utils.rand(2.2, 3.2), 10, 10),
      new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.85 })
    );
    leaves.position.y = 4.5;
    leaves.castShadow = true;
    group.add(leaves);

    // Segunda camada
    const leaves2 = new THREE.Mesh(
      new THREE.SphereGeometry(Utils.rand(1.6, 2.4), 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x388e3c, roughness: 0.85 })
    );
    leaves2.position.y = 5.8;
    group.add(leaves2);

    group.position.set(x, 0, z);
    this.scene.add(group);
    this.trees.push(group);
  }

  createStreetLights() {
    for (let i = -4; i <= 4; i++) {
      this.addStreetLight(i * 40, 10);
      this.addStreetLight(i * 40, -10);
      this.addStreetLight(10, i * 40);
      this.addStreetLight(-10, i * 40);
    }
  }

  addStreetLight(x, z) {
    const group = new THREE.Group();
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.15, 7, 8),
      new THREE.MeshStandardMaterial({ color: 0x333333 })
    );
    pole.position.y = 3.5;
    group.add(pole);

    const light = new THREE.PointLight(0xfff0dd, 0.6, 25);
    light.position.y = 7;
    group.add(light);

    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xfff8e1 })
    );
    bulb.position.y = 7;
    group.add(bulb);

    group.position.set(x, 0, z);
    this.scene.add(group);
  }

  createCafe() {
    // Café com toldo laranja/branco como na imagem
    const group = new THREE.Group();

    const building = new THREE.Mesh(
      new THREE.BoxGeometry(18, 8, 12),
      new THREE.MeshStandardMaterial({ color: 0xf5f5f5 })
    );
    building.position.y = 4;
    building.castShadow = true;
    group.add(building);

    // Toldo
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(18.5, 0.3, 3),
      new THREE.MeshStandardMaterial({ color: 0xff9800 })
    );
    awning.position.set(0, 5.5, 7);
    group.add(awning);

    // Listras do toldo
    for (let i = 0; i < 6; i++) {
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 0.32, 3.1),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xff9800 : 0xffffff })
      );
      stripe.position.set(-7.5 + i * 3, 5.5, 7);
      group.add(stripe);
    }

    // Letreiro CAFÉ
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 42px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('CAFÉ', 128, 48);
    const tex = new THREE.CanvasTexture(canvas);
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 2),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    sign.position.set(0, 7, 6.2);
    group.add(sign);

    // Mesas externas
    for (let i = -1; i <= 1; i++) {
      const table = new THREE.Mesh(
        new THREE.CylinderGeometry(0.6, 0.6, 0.8, 12),
        new THREE.MeshStandardMaterial({ color: 0x8d6e63 })
      );
      table.position.set(i * 4, 0.4, 10);
      group.add(table);
    }

    group.position.set(45, 0, 25);
    this.scene.add(group);
  }

  createBillboard() {
    // Outdoor LILO WORLD
    const group = new THREE.Group();
    const pole = new THREE.Mesh(
      new THREE.BoxGeometry(1, 12, 1),
      new THREE.MeshStandardMaterial({ color: 0x444444 })
    );
    pole.position.y = 6;
    group.add(pole);

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    // Fundo gradiente azul
    const grad = ctx.createLinearGradient(0, 0, 512, 256);
    grad.addColorStop(0, '#1a73e8');
    grad.addColorStop(1, '#00bcd4');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 72px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('LILO', 200, 110);
    ctx.fillStyle = '#00e676';
    ctx.fillText('WORLD', 320, 180);
    // Globo
    ctx.beginPath();
    ctx.arc(420, 80, 40, 0, Math.PI * 2);
    ctx.fillStyle = '#4fc3f7';
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 8),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    board.position.set(0, 14, 0.6);
    group.add(board);

    // Verso
    const back = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 8),
      new THREE.MeshStandardMaterial({ color: 0x333333 })
    );
    back.position.set(0, 14, -0.6);
    back.rotation.y = Math.PI;
    group.add(back);

    group.position.set(-30, 0, 40);
    this.scene.add(group);
  }

  createParkedCars() {
    // Carros estacionados estilo da imagem (esportivos)
    const positions = [
      { x: 25, z: 8, rot: 0, color: 0xe53935 },
      { x: -20, z: -12, rot: Math.PI / 2, color: 0xffffff },
      { x: 55, z: -5, rot: 0, color: 0x1e88e5 },
      { x: -50, z: 15, rot: Math.PI, color: 0x43a047 },
      { x: 10, z: 55, rot: -Math.PI / 2, color: 0xffb300 }
    ];

    positions.forEach(p => {
      const car = createSimpleCar(p.color);
      car.position.set(p.x, 0, p.z);
      car.rotation.y = p.rot;
      this.scene.add(car);
    });
  }
}

// Carro esportivo simples (estilo da imagem)
function createSimpleCar(color = 0xe53935) {
  const group = new THREE.Group();

  // Chassi
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.55, 4.5),
    new THREE.MeshStandardMaterial({ color, metalness: 0.6, roughness: 0.3 })
  );
  body.position.y = 0.55;
  body.castShadow = true;
  group.add(body);

  // Cabine
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.5, 2.2),
    new THREE.MeshStandardMaterial({ color, metalness: 0.5, roughness: 0.3 })
  );
  cabin.position.set(0, 1.05, -0.3);
  cabin.castShadow = true;
  group.add(cabin);

  // Vidros
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x88ccee,
    transparent: true,
    opacity: 0.6,
    metalness: 0.9,
    roughness: 0.1
  });
  const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.45), glassMat);
  windshield.position.set(0, 1.15, 0.85);
  windshield.rotation.x = -0.3;
  group.add(windshield);

  // Rodas
  const wheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.25, 12);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.7 });
  const positions = [
    [-1.1, 0.35, 1.4],
    [1.1, 0.35, 1.4],
    [-1.1, 0.35, -1.4],
    [1.1, 0.35, -1.4]
  ];
  positions.forEach(pos => {
    const wheel = new THREE.Mesh(wheelGeo, wheelMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(...pos);
    wheel.castShadow = true;
    group.add(wheel);
  });

  // Faróis
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xffffcc });
  const leftLight = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.15, 0.1), lightMat);
  leftLight.position.set(-0.7, 0.55, 2.25);
  group.add(leftLight);
  const rightLight = leftLight.clone();
  rightLight.position.x = 0.7;
  group.add(rightLight);

  group.userData.isCar = true;
  return group;
}
