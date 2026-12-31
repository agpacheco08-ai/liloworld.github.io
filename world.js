const scene=new THREE.Scene(), solidos=[], luzesNoturnas=[];
const mat=(c,r=.75,m=.05)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
function bloco(w,h,d,c,x,y,z,pai=scene,m){
  const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m||mat(c));
  o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;pai.add(o);return o;
}

// Terreno natural e malha viária
bloco(260,1,260,0x4d7c3e,0,-.5,0,scene,TEX.grama());
for(let i=-2;i<=2;i++){
  bloco(12,.1,260,0x2b2e33,i*48,.01,0,scene,TEX.asfalto());
  const ruaH=bloco(260,.1,12,0x2b2e33,0,.02,i*48,scene,TEX.asfalto());
  ruaH.rotation.y=Math.PI/2;
  ruaH.geometry=new THREE.BoxGeometry(12,.1,260);
}

// Arquitetura urbana variada com embasamento, janelas emolduradas, varandas e telhados
const cores=[0xd9c5ab,0xb2c0cb,0xc97b63,0xe6dfd3,0x8697a3,0xc7b299];
const matMoldura=mat(0xeae5dc,.7,.05);
const matTelhado=mat(0x6e3b2e,.82,.08);
const matVaranda=mat(0x2a3540,.3,.7);

function construirPredio(x,z,h,cor,estilo){
  const g=new THREE.Group();
  g.position.set(x,0,z);
  const fachadaMat=TEX.fachada(cor,estilo);

  // Térreo comercial com vitrines e marquise
  bloco(12.2,3.4,12.2,0,0,1.7,0,g,mat(0x3a4048,.75,.1));
  bloco(12.8,.28,12.8,0,0,3.45,0,g,matMoldura);
  for(const s of [-1,1]){
    bloco(8.4,2.1,.15,0,0,1.35,s*6.12,g,TEX.vidroPredio(Math.random()>.35));
    bloco(.15,2.1,8.4,0,s*6.12,1.35,0,g,TEX.vidroPredio(Math.random()>.35));
  }

  // Corpo principal do edifício
  const corpoH=Math.max(4,h-3.4);
  bloco(11.6,corpoH,11.6,0,0,3.4+corpoH/2,0,g,fachadaMat);

  // Andares: janelas recuadas, peitoris e varandas alternadas
  const andares=Math.floor((corpoH-1)/3.1);
  for(let a=0;a<andares;a++){
    const y=5.0+a*3.1;
    // Friso horizontal entre andares
    bloco(11.85,.18,11.85,0,0,y-1.35,0,g,matMoldura);
    for(const dx of [-3.3,0,3.3]){
      const acesa=Math.random()>.62;
      const vMat=TEX.vidroPredio(acesa);
      // Frente e trás
      for(const sz of [-1,1]){
        bloco(1.9,1.55,.16,0,dx,y,sz*5.82,g,vMat);
        bloco(2.15,.16,.28,0,dx,y-.82,sz*5.86,g,matMoldura);
      }
      // Laterais
      for(const sx of [-1,1]){
        bloco(.16,1.55,1.9,0,sx*5.82,y,dx,g,vMat);
        bloco(.28,.16,2.15,0,sx*5.86,y-.82,dx,g,matMoldura);
      }
    }
    // Varandas em andares pares para prédios residenciais
    if(estilo!==2 && a%2===1){
      for(const sz of [-1,1]){
        bloco(5.6,.18,1.1,0,0,y-.82,sz*6.25,g,matMoldura);
        bloco(5.6,.75,.08,0,0,y-.38,sz*6.75,g,matVaranda);
      }
    }
  }

  // Cobertura: platibanda ou telhado inclinado
  const topoY=3.4+corpoH;
  if(h<15){
    const cone=new THREE.Mesh(new THREE.ConeGeometry(8.5,2.6,4),matTelhado);
    cone.rotation.y=Math.PI/4;
    cone.position.y=topoY+1.3;
    cone.castShadow=cone.receiveShadow=true;
    g.add(cone);
  }else{
    bloco(12.0,.7,12.0,0,0,topoY+.35,0,g,matMoldura);
    bloco(4.2,1.6,4.2,0,1.5,topoY+1.1,1.5,g,mat(0x58626b,.7,.2));
  }

  scene.add(g);
  solidos.push({x,z,r:6.7});
}

for(let i=-2;i<2;i++)for(let j=-2;j<2;j++)for(const [dx,dz] of [[-9,-9],[9,9],[-9,9],[9,-9]]){
  const x=i*48+24+dx,z=j*48+24+dz,h=7+Math.random()*(Math.abs(i+.5)<1?26:9);
  construirPredio(x,z,h,cores[(Math.random()*cores.length)|0],(Math.random()*3)|0);
}

const colide=(x,z,r)=>Math.abs(x)>128||Math.abs(z)>128||solidos.some(s=>Math.abs(x-s.x)<s.r+r&&Math.abs(z-s.z)<s.r+r);
const ceu=new THREE.HemisphereLight(0xd8ecff,0x4b5d3f,.75),sol=new THREE.DirectionalLight(0xfff1d6,1.15);
sol.castShadow=true;sol.shadow.mapSize.set(1024,1024);sol.shadow.bias=-0.0005;
Object.assign(sol.shadow.camera,{left:-65,right:65,top:65,bottom:-65,far:300});
scene.add(ceu,sol,sol.target);

// Calçadas rejuntadas, faixas de sinalização, postes e árvores orgânicas
const matTronco=mat(0x5c3e26,.88,.02);
const matFolha1=mat(0x3a7334,.85,.0);
const matFolha2=mat(0x4b8a42,.82,.0);
const matPoste=mat(0x2d333a,.4,.7);
const matLampada=new THREE.MeshStandardMaterial({color:0xfff3cc,emissive:0xffcf70,emissiveIntensity:0,roughness:.2});

function criarArvore(x,z){
  const g=new THREE.Group();
  g.position.set(x,0,z);
  const h=1.8+Math.random()*.7;
  const tronco=new THREE.Mesh(new THREE.CylinderGeometry(.14,.26,h,10),matTronco);
  tronco.position.y=h/2;tronco.castShadow=true;g.add(tronco);

  // Galhos e copa orgânica composta por múltiplos aglomerados assimétricos
  const offsets=[[0,h+.7,0,1.25],[.65,h+.35,.35,.9],[-.6,h+.4,-.3,.95],[.2,h+.4,-.65,.85],[-.25,h+.95,.3,.8]];
  offsets.forEach(([ox,oy,oz,rad],idx)=>{
    const copa=new THREE.Mesh(new THREE.DodecahedronGeometry(rad,1),idx%2?matFolha2:matFolha1);
    copa.position.set(ox,oy,oz);
    copa.scale.set(1.1,.85,1.05);
    copa.rotation.set(idx*.5,idx*.9,0);
    copa.castShadow=copa.receiveShadow=true;
    g.add(copa);
  });
  scene.add(g);
  solidos.push({x,z,r:.32});
}

for(let i=-2;i<=2;i++)for(let t=-120;t<=120;t+=12){
  if(Math.abs(((t+24)%48+48)%48-24)<9)continue;
  for(const s of [-7,7]){
    bloco(2,.16,12,0xc7c2b8,i*48+s,.06,t,scene,TEX.calcada());
    bloco(12,.15,2,0xc7c2b8,t,.05,i*48+s,scene,TEX.calcada());
  }
  bloco(.22,.04,4.2,0xf4ebd0,i*48,.07,t);
  bloco(4.2,.04,.22,0xf4ebd0,t,.07,i*48);

  const x=i*48+7.45;
  criarArvore(x,t);

  // Poste de luz urbano intercalado
  if(Math.abs(t)%24===0){
    const px=i*48-7.35;
    const poste=new THREE.Mesh(new THREE.CylinderGeometry(.07,.11,4.6,8),matPoste);
    poste.position.set(px,2.3,t);poste.castShadow=true;scene.add(poste);
    bloco(.9,.08,.12,0,px+.4,4.55,t,scene,matPoste);
    const bulbo=new THREE.Mesh(new THREE.SphereGeometry(.18,10,8),matLampada);
    bulbo.position.set(px+.78,4.48,t);scene.add(bulbo);
    luzesNoturnas.push(bulbo);
  }
}
