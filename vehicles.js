const carros=[],MODELOS=[],faroisCarros=[];
[["Popular",2,3.8,.9,18,800],["Sedã",2,4.8,.8,22,1500],["SUV",2.3,4.6,1.3,21,2200],["Picape",2.3,5.2,1.1,19,2400],["Esportivo",2.2,4.4,.6,30,4000],["Superesportivo",2.4,4.5,.45,40,9000],["Luxo",2.3,5.6,.8,27,7000],["Clássico",2,4.6,.9,17,3000],["Conversível",2.1,4.2,.6,26,3800],["Elétrico",2.1,4.3,.95,28,3500]]
.forEach(([cat,w,c,h,max,preco],t)=>["Lilo","Aurora","Vento","Serra","Brisa"].forEach((n,i)=>MODELOS.push({nome:cat+" "+n,cat,w:w+i*.05,c:c+(i-2)*.22,h:h+(i%3)*.09,max:max+i,preco:preco+i*250,i,cor:new THREE.Color().setHSL((t*5+i)/50,.72,.46).getHex()})));

function criarCarro(m,x,z){
  const g=new THREE.Group(),{w,c,h,cat,i,cor}=m;
  const pintura=new THREE.MeshStandardMaterial({color:cor,roughness:.22,metalness:.55});
  const cromo=mat(0xdce2e8,.18,.88);
  const plastico=mat(0x1d2024,.75,.1);
  const interiorMat=mat(0x2b2623,.82,.05);
  const vidroMat=TEX.vidroAuto();

  // Perfil lateral esculpido e extrudado com chanfros suaves para carroceria curva
  const shape=new THREE.Shape();
  const hc=c/2, altBase=h*.85;
  shape.moveTo(-hc, 0.36);
  shape.lineTo(hc, 0.36);
  shape.quadraticCurveTo(hc+.14, 0.55, hc-.05, 0.36+altBase*.78);
  shape.quadraticCurveTo(hc*.55, 0.36+altBase, hc*.28, 0.36+altBase*1.04);

  if(cat==="Conversível"){
    shape.lineTo(hc*.12, 0.36+altBase*1.38);
    shape.lineTo(hc*.04, 0.36+altBase*1.38);
    shape.lineTo(-hc*.08, 0.36+altBase);
    shape.lineTo(-hc*.88, 0.36+altBase*.96);
  }else if(cat==="Picape"){
    shape.lineTo(hc*.10, 0.36+altBase+0.68);
    shape.lineTo(-hc*.28, 0.36+altBase+0.68);
    shape.lineTo(-hc*.34, 0.36+altBase*.95);
    shape.lineTo(-hc*.94, 0.36+altBase*.95);
  }else if(cat==="SUV"){
    shape.lineTo(hc*.12, 0.36+altBase+0.78);
    shape.quadraticCurveTo(-hc*.35, 0.36+altBase+0.82, -hc*.86, 0.36+altBase+0.72);
    shape.lineTo(-hc*.96, 0.36+altBase*.92);
  }else{
    shape.lineTo(hc*.08, 0.36+altBase+0.62);
    shape.quadraticCurveTo(-hc*.28, 0.36+altBase+0.66, -hc*.68, 0.36+altBase+0.12);
    shape.lineTo(-hc*.95, 0.36+altBase*.95);
  }
  shape.quadraticCurveTo(-hc-.12, 0.58, -hc, 0.36);

  const larguraCorpo=w*.86;
  const extrude=new THREE.ExtrudeGeometry(shape,{
    depth:larguraCorpo,
    bevelEnabled:true,
    bevelSegments:4,
    steps:1,
    bevelSize:0.09,
    bevelThickness:0.09
  });
  extrude.translate(0,0,-larguraCorpo/2);
  extrude.rotateY(Math.PI/2);
  const carroceria=new THREE.Mesh(extrude,pintura);
  carroceria.castShadow=carroceria.receiveShadow=true;
  g.add(carroceria);

  // Para-choques dianteiro e traseiro arredondados + grade frontal
  for(const sz of [1,-1]){
    const pc=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,w*.94,12),plastico);
    pc.rotation.z=Math.PI/2;
    pc.position.set(0,.42,sz*(hc+.06));
    g.add(pc);
  }
  bloco(w*.56,.22,.08,0,0,.58,hc+.09,g,cromo);

  // Vidros (para-brisa inclinado, vidro traseiro e janelas laterais)
  if(cat!=="Conversível"){
    const altCab=cat==="SUV"?.72:.56;
    const compCab=cat==="Picape"?c*.28:c*.44;
    const zCab=cat==="Picape"?c*.12:-c*.06;
    const cabineVidro=new THREE.Mesh(new THREE.BoxGeometry(w*.84,altCab,compCab),vidroMat);
    cabineVidro.position.set(0,0.36+altBase+altCab*.46,zCab);
    g.add(cabineVidro);
  }else{
    const pb=new THREE.Mesh(new THREE.BoxGeometry(w*.82,.38,.06),vidroMat);
    pb.position.set(0,0.36+altBase+.18,hc*.10);
    pb.rotation.x=-.42;
    g.add(pb);
  }

  // Interior reconhecível (painel, volante e bancos dianteiros)
  bloco(w*.74,.22,.35,0,0,0.36+altBase*.95,hc*.14,g,interiorMat);
  const volante=new THREE.Mesh(new THREE.TorusGeometry(.16,.025,8,16),plastico);
  volante.position.set(-w*.22,0.36+altBase+0.16,hc*.04);
  volante.rotation.x=-.45;
  g.add(volante);
  for(const sx of [-w*.22,w*.22]){
    bloco(.38,.48,.12,0,sx,0.36+altBase+0.12,-c*.08,g,interiorMat);
  }

  // Aerofólio e detalhes esportivos
  if(cat.includes("portivo")||i==4){
    bloco(w*.92,.06,.32,0,0,0.36+altBase+0.24,-hc+.16,g,pintura);
    for(const sx of [-w*.32,w*.32])bloco(.06,.22,.12,0,sx,0.36+altBase+0.12,-hc+.16,g,plastico);
  }

  // Retrovisores externos
  for(const sx of [-1,1]){
    bloco(.16,.11,.14,0,sx*(w*.52),0.36+altBase+0.08,hc*.12,g,pintura);
  }

  // Faróis dianteiros e lanternas traseiras emissivas
  const farolMat=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff2cc,emissiveIntensity:0.5,roughness:.1});
  const lanternaMat=new THREE.MeshStandardMaterial({color:0xcc1111,emissive:0xff1e1e,emissiveIntensity:0.45,roughness:.2});
  for(const sx of [-w*.34,w*.34]){
    const farol=new THREE.Mesh(new THREE.SphereGeometry(.12,12,10),farolMat);
    farol.scale.set(1.3,.75,.5);
    farol.position.set(sx,0.36+altBase*.62,hc+.07);
    g.add(farol);
    faroisCarros.push(farolMat);

    const lant=new THREE.Mesh(new THREE.BoxGeometry(.26,.12,.06),lanternaMat);
    lant.position.set(sx,0.36+altBase*.65,-hc-.06);
    g.add(lant);
  }

  // Rodas detalhadas: pneu arredondado (Torus) + aro metálico + cubo central
  const pneuMat=mat(0x16171a,.85,.05);
  for(const a of [-w*.47,w*.47])for(const b of [-c*.32,c*.32]){
    const roda=new THREE.Group();
    roda.position.set(a,.46,b);
    const pneu=new THREE.Mesh(new THREE.TorusGeometry(.34,.14,12,24),pneuMat);
    pneu.rotation.y=Math.PI/2;
    pneu.castShadow=true;
    roda.add(pneu);
    const aro=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,.22,16),cromo);
    aro.rotation.z=Math.PI/2;
    roda.add(aro);
    g.add(roda);
  }

  g.position.set(x,0,z);
  scene.add(g);
  carros.push({g,nome:m.nome,max:m.max,v:0});
}

[[0,-4,8],[5,4,-20],[15,-44,30],[20,44,10]].forEach(([n,x,z])=>criarCarro(MODELOS[n],x,z));

function dirigir(c,acel,giro,dt){
  c.v+=acel*c.max*.7*dt;c.v*=Math.pow(acel?.85:.3,dt);
  c.v=Math.max(-7,Math.min(c.max,c.v));
  c.g.rotation.y+=giro*dt*1.8*Math.max(-1,Math.min(1,c.v/6));
  const p=c.g.position,x=p.x+Math.sin(c.g.rotation.y)*c.v*dt,z=p.z+Math.cos(c.g.rotation.y)*c.v*dt;
  if(colide(x,z,1.6)||carros.some(o=>o!==c&&Math.hypot(o.g.position.x-x,o.g.position.z-z)<3.5))c.v*=-.3;
  else p.set(x,0,z);
}
