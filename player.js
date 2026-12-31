// Controle do jogador
class Player {
  constructor(scene, camera, characterData) {
    this.scene = scene;
    this.camera = camera;
    this.speed = 8;
    this.runMultiplier = 1.8;
    this.isRunning = false;
    this.velocity = new THREE.Vector3();
    this.direction = new THREE.Vector3();
    this.keys = {};
    this.joystick = { x: 0, y: 0 };
    this.yaw = 0;
    this.pitch = 0.3;
    this.cameraDistance = 7;
    this.cameraHeight = 3.5;
    this.money = 5000;
    this.stars = 0;
    this.inVehicle = null;

    // Mesh do personagem
    this.mesh = createCharacterMesh(characterData, 1);
    this.mesh.position.set(0, 0, 15);
    scene.add(this.mesh);

    this.setupInput();
  }

  setupInput() {
    window.addEventListener('keydown', e => {
      this.keys[e.code] = true;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.isRunning = true;
    });
    window.addEventListener('keyup', e => {
      this.keys[e.code] = false;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.isRunning = false;
    });

    // Mouse look (desktop)
    let isPointerLocked = false;
    document.addEventListener('click', () => {
      if (!document.pointerLockElement && document.getElementById('game') && !document.getElementById('game').classList.contains('hidden')) {
        document.body.requestPointerLock();
      }
    });
    document.addEventListener('pointerlockchange', () => {
      isPointerLocked = !!document.pointerLockElement;
    });
    document.addEventListener('mousemove', e => {
      if (!isPointerLocked) return;
      this.yaw -= e.movementX * 0.002;
      this.pitch = Utils.clamp(this.pitch - e.movementY * 0.002, 0.1, 1.2);
    });
  }

  setJoystick(x, y) {
    this.joystick.x = x;
    this.joystick.y = y;
  }

  update(dt) {
    if (this.inVehicle) {
      this.updateVehicle(dt);
      return;
    }

    // Input
    this.direction.set(0, 0, 0);
    if (this.keys['KeyW'] || this.keys['ArrowUp']) this.direction.z -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) this.direction.z += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) this.direction.x -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) this.direction.x += 1;

    // Joystick mobile
    if (Math.abs(this.joystick.x) > 0.1 || Math.abs(this.joystick.y) > 0.1) {
      this.direction.x += this.joystick.x;
      this.direction.z += this.joystick.y;
    }

    if (this.direction.length() > 0) {
      this.direction.normalize();

      // Rotaciona direção com base no yaw da câmera
      const angle = this.yaw;
      const sin = Math.sin(angle);
      const cos = Math.cos(angle);
      const dx = this.direction.x * cos - this.direction.z * sin;
      const dz = this.direction.x * sin + this.direction.z * cos;

      const currentSpeed = this.speed * (this.isRunning || this.keys['Space'] ? this.runMultiplier : 1);
      this.mesh.position.x += dx * currentSpeed * dt;
      this.mesh.position.z += dz * currentSpeed * dt;

      // Rotação do personagem
      this.mesh.rotation.y = Math.atan2(dx, dz);

      animateWalk(this.mesh, performance.now() / 1000, this.isRunning ? 1.5 : 1);
    } else {
      stopWalk(this.mesh);
    }

    // Limites da cidade
    this.mesh.position.x = Utils.clamp(this.mesh.position.x, -190, 190);
    this.mesh.position.z = Utils.clamp(this.mesh.position.z, -190, 190);

    this.updateCamera(dt);
  }

  updateCamera(dt) {
    const target = this.mesh.position.clone();
    target.y += 1.5;

    const offset = new THREE.Vector3(
      Math.sin(this.yaw) * this.cameraDistance,
      this.cameraHeight + Math.sin(this.pitch) * 2,
      Math.cos(this.yaw) * this.cameraDistance
    );

    const desired = target.clone().add(offset);
    this.camera.position.lerp(desired, 1 - Math.pow(0.01, dt));
    this.camera.lookAt(target);
  }

  updateVehicle(dt) {
    // Controle simples de carro
    const car = this.inVehicle;
    let accel = 0;
    let steer = 0;

    if (this.keys['KeyW'] || this.keys['ArrowUp'] || this.joystick.y < -0.2) accel = 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown'] || this.joystick.y > 0.2) accel = -0.6;
    if (this.keys['KeyA'] || this.keys['ArrowLeft'] || this.joystick.x < -0.2) steer = 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight'] || this.joystick.x > 0.2) steer = -1;

    car.userData.speed = (car.userData.speed || 0) + accel * 20 * dt;
    car.userData.speed *= 0.98; // atrito
    car.userData.speed = Utils.clamp(car.userData.speed, -15, 35);

    if (Math.abs(car.userData.speed) > 0.5) {
      car.rotation.y += steer * 1.8 * dt * Math.sign(car.userData.speed);
    }

    const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(car.quaternion);
    car.position.add(forward.multiplyScalar(car.userData.speed * dt));

    // Limites
    car.position.x = Utils.clamp(car.position.x, -190, 190);
    car.position.z = Utils.clamp(car.position.z, -190, 190);

    this.mesh.position.copy(car.position);
    this.mesh.position.y = 0.1;
    this.mesh.visible = false;

    // Câmera atrás do carro
    const target = car.position.clone();
    target.y += 2;
    const offset = new THREE.Vector3(
      Math.sin(car.rotation.y) * 10,
      5,
      Math.cos(car.rotation.y) * 10
    );
    this.camera.position.lerp(target.clone().add(offset), 0.08);
    this.camera.lookAt(target);
  }

  enterVehicle(car) {
    this.inVehicle = car;
    this.mesh.visible = false;
    Events.emit('mission', 'Você entrou no veículo! Use WASD para dirigir.');
  }

  exitVehicle() {
    if (!this.inVehicle) return;
    this.mesh.position.copy(this.inVehicle.position);
    this.mesh.position.x += 2.5;
    this.mesh.position.y = 0;
    this.mesh.visible = true;
    this.inVehicle.userData.speed = 0;
    this.inVehicle = null;
    Events.emit('mission', 'Você saiu do veículo.');
  }

  addMoney(amount) {
    this.money += amount;
    Events.emit('money', this.money);
  }
}
