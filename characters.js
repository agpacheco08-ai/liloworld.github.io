// Definição dos personagens disponíveis (estilo da imagem de seleção)
const CHARACTERS = [
  { id: 0, name: 'Lucas', skin: 0xffdbac, hair: 0x3d2314, clothes: 0x111111, style: 'hoodie' },
  { id: 1, name: 'Sofia', skin: 0xffdbac, hair: 0x1a1a1a, clothes: 0x5c6bc0, style: 'casual' },
  { id: 2, name: 'Pedro', skin: 0xc68642, hair: 0x1a1a1a, clothes: 0x212121, style: 'cap' },
  { id: 3, name: 'Ana', skin: 0xffdbac, hair: 0x4a3728, clothes: 0xe91e63, style: 'hoodie' },
  { id: 4, name: 'Rafael', skin: 0x8d5524, hair: 0x1a1a1a, clothes: 0x1a237e, style: 'casual' },
  { id: 5, name: 'Julia', skin: 0xffdbac, hair: 0xf5d76e, clothes: 0x7b1fa2, style: 'casual' },
  { id: 6, name: 'Bruno', skin: 0xffdbac, hair: 0x3d2314, clothes: 0xffffff, style: 'glasses' },
  { id: 7, name: 'Lara', skin: 0xffdbac, hair: 0x1a1a1a, clothes: 0x00695c, style: 'headphones' }
];

// Cria um personagem 3D simples mas estilizado (sem modelos externos)
function createCharacterMesh(charData, scale = 1) {
  const group = new THREE.Group();
  group.userData = { ...charData };

  // Corpo (tronco)
  const bodyGeo = new THREE.BoxGeometry(0.45 * scale, 0.7 * scale, 0.25 * scale);
  const bodyMat = new THREE.MeshStandardMaterial({ color: charData.clothes, roughness: 0.7 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 1.15 * scale;
  body.castShadow = true;
  group.add(body);

  // Cabeça
  const headGeo = new THREE.SphereGeometry(0.22 * scale, 16, 16);
  const headMat = new THREE.MeshStandardMaterial({ color: charData.skin, roughness: 0.6 });
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.y = 1.7 * scale;
  head.castShadow = true;
  group.add(head);

  // Cabelo
  const hairGeo = new THREE.SphereGeometry(0.24 * scale, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.55);
  const hairMat = new THREE.MeshStandardMaterial({ color: charData.hair, roughness: 0.9 });
  const hair = new THREE.Mesh(hairGeo, hairMat);
  hair.position.y = 1.78 * scale;
  group.add(hair);

  // Pernas
  const legGeo = new THREE.BoxGeometry(0.16 * scale, 0.55 * scale, 0.16 * scale);
  const legMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.8 });
  const leftLeg = new THREE.Mesh(legGeo, legMat);
  leftLeg.position.set(-0.12 * scale, 0.45 * scale, 0);
  leftLeg.castShadow = true;
  group.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, legMat);
  rightLeg.position.set(0.12 * scale, 0.45 * scale, 0);
  rightLeg.castShadow = true;
  group.add(rightLeg);

  // Braços
  const armGeo = new THREE.BoxGeometry(0.12 * scale, 0.5 * scale, 0.12 * scale);
  const armMat = new THREE.MeshStandardMaterial({ color: charData.clothes, roughness: 0.7 });
  const leftArm = new THREE.Mesh(armGeo, armMat);
  leftArm.position.set(-0.32 * scale, 1.15 * scale, 0);
  leftArm.castShadow = true;
  group.add(leftArm);

  const rightArm = new THREE.Mesh(armGeo, armMat);
  rightArm.position.set(0.32 * scale, 1.15 * scale, 0);
  rightArm.castShadow = true;
  group.add(rightArm);

  // Acessórios por estilo
  if (charData.style === 'cap') {
    const capGeo = new THREE.CylinderGeometry(0.26 * scale, 0.26 * scale, 0.08 * scale, 16);
    const cap = new THREE.Mesh(capGeo, new THREE.MeshStandardMaterial({ color: 0x111111 }));
    cap.position.y = 1.92 * scale;
    group.add(cap);
    // Aba
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.28 * scale, 0.02 * scale, 0.18 * scale),
      new THREE.MeshStandardMaterial({ color: 0x111111 })
    );
    visor.position.set(0, 1.88 * scale, 0.18 * scale);
    group.add(visor);
  }

  if (charData.style === 'glasses') {
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.8 });
    const leftGlass = new THREE.Mesh(new THREE.BoxGeometry(0.12 * scale, 0.08 * scale, 0.02 * scale), glassMat);
    leftGlass.position.set(-0.1 * scale, 1.72 * scale, 0.2 * scale);
    group.add(leftGlass);
    const rightGlass = new THREE.Mesh(new THREE.BoxGeometry(0.12 * scale, 0.08 * scale, 0.02 * scale), glassMat);
    rightGlass.position.set(0.1 * scale, 1.72 * scale, 0.2 * scale);
    group.add(rightGlass);
  }

  if (charData.style === 'headphones') {
    const hpMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
    const leftHP = new THREE.Mesh(new THREE.SphereGeometry(0.1 * scale, 8, 8), hpMat);
    leftHP.position.set(-0.25 * scale, 1.7 * scale, 0);
    group.add(leftHP);
    const rightHP = new THREE.Mesh(new THREE.SphereGeometry(0.1 * scale, 8, 8), hpMat);
    rightHP.position.set(0.25 * scale, 1.7 * scale, 0);
    group.add(rightHP);
  }

  // Sapatos
  const shoeGeo = new THREE.BoxGeometry(0.18 * scale, 0.1 * scale, 0.28 * scale);
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.3 });
  const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
  leftShoe.position.set(-0.12 * scale, 0.12 * scale, 0.04 * scale);
  group.add(leftShoe);
  const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
  rightShoe.position.set(0.12 * scale, 0.12 * scale, 0.04 * scale);
  group.add(rightShoe);

  group.userData.leftLeg = leftLeg;
  group.userData.rightLeg = rightLeg;
  group.userData.leftArm = leftArm;
  group.userData.rightArm = rightArm;

  return group;
}

// Animação simples de caminhada
function animateWalk(mesh, time, speed = 1) {
  if (!mesh.userData.leftLeg) return;
  const swing = Math.sin(time * 8 * speed) * 0.4;
  mesh.userData.leftLeg.rotation.x = swing;
  mesh.userData.rightLeg.rotation.x = -swing;
  mesh.userData.leftArm.rotation.x = -swing * 0.7;
  mesh.userData.rightArm.rotation.x = swing * 0.7;
}

function stopWalk(mesh) {
  if (!mesh.userData.leftLeg) return;
  mesh.userData.leftLeg.rotation.x = 0;
  mesh.userData.rightLeg.rotation.x = 0;
  mesh.userData.leftArm.rotation.x = 0;
  mesh.userData.rightArm.rotation.x = 0;
}
