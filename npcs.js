// NPCs caminhando pela cidade
class NPCSystem {
  constructor(scene) {
    this.scene = scene;
    this.npcs = [];
    this.spawnNPCs(35); // vários NPCs
  }

  spawnNPCs(count) {
    for (let i = 0; i < count; i++) {
      const charData = Utils.choice(CHARACTERS);
      const mesh = createCharacterMesh(charData, 0.95);
      
      // Posição inicial em calçadas / áreas de grama
      let x, z;
      do {
        x = Utils.rand(-150, 150);
        z = Utils.rand(-150, 150);
      } while (Math.abs(x) < 8 && Math.abs(z) < 8);

      mesh.position.set(x, 0, z);
      mesh.userData.target = new THREE.Vector3(
        x + Utils.rand(-30, 30),
        0,
        z + Utils.rand(-30, 30)
      );
      mesh.userData.speed = Utils.rand(1.5, 3.2);
      mesh.userData.wait = 0;
      mesh.userData.name = charData.name;

      this.scene.add(mesh);
      this.npcs.push(mesh);
    }
  }

  update(dt) {
    const time = performance.now() / 1000;

    this.npcs.forEach(npc => {
      if (npc.userData.wait > 0) {
        npc.userData.wait -= dt;
        stopWalk(npc);
        return;
      }

      const target = npc.userData.target;
      const dx = target.x - npc.position.x;
      const dz = target.z - npc.position.z;
      const dist = Math.sqrt(dx * dx + dz * dz);

      if (dist < 1.5) {
        // Novo destino
        npc.userData.target.set(
          Utils.clamp(npc.position.x + Utils.rand(-40, 40), -160, 160),
          0,
          Utils.clamp(npc.position.z + Utils.rand(-40, 40), -160, 160)
        );
        npc.userData.wait = Utils.rand(1, 4); // pausa
        stopWalk(npc);
        return;
      }

      // Move
      const speed = npc.userData.speed;
      npc.position.x += (dx / dist) * speed * dt;
      npc.position.z += (dz / dist) * speed * dt;
      npc.rotation.y = Math.atan2(dx, dz);

      animateWalk(npc, time, speed / 3);
    });
  }
}
