// Sistema de veículos
class VehicleSystem {
  constructor(scene) {
    this.scene = scene;
    this.cars = [];
    this.spawnCars();
  }

  spawnCars() {
    const colors = [0xe53935, 0x1e88e5, 0xffffff, 0x43a047, 0xffb300, 0x8e24aa, 0x00acc1];
    const spots = [
      { x: 20, z: 6 }, { x: -25, z: -8 }, { x: 60, z: 12 },
      { x: -55, z: 20 }, { x: 8, z: 60 }, { x: -15, z: -50 },
      { x: 70, z: -30 }, { x: -70, z: 40 }, { x: 35, z: -55 }
    ];

    spots.forEach((s, i) => {
      const car = createSimpleCar(colors[i % colors.length]);
      car.position.set(s.x, 0, s.z);
      car.rotation.y = Math.random() * Math.PI * 2;
      car.userData.speed = 0;
      car.userData.drivable = true;
      this.scene.add(car);
      this.cars.push(car);
    });
  }

  // Encontra carro próximo ao jogador
  getNearestCar(playerPos, maxDist = 5) {
    let nearest = null;
    let minD = maxDist;
    this.cars.forEach(car => {
      const d = Utils.distance(playerPos, car.position);
      if (d < minD) {
        minD = d;
        nearest = car;
      }
    });
    return nearest;
  }

  update(dt) {
    // Carros NPCs andando lentamente nas avenidas (simples)
    // Por enquanto estáticos para estabilidade
  }
}
