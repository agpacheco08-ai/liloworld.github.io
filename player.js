const PELES=["#f6d3bd","#e8b796","#d49a73","#b97a57","#9a5f3f","#7a472e","#5c3422","#3f2418"],FIOS=["#15100d","#3a2417","#6b4226","#b5832f","#e3c27a","#8c2f1b"],PANOS=["#1f8a8a","#c0392b","#2c3e70","#222222","#eeeeee","#d99a1e","#6b3fa0","#3c7a3c"];
const BASE={pele:2,rosto:0,cabelo:1,corCabelo:1,sobrancelha:0,olhos:0,corOlhos:0,nariz:0,boca:0,orelhas:0,altura:100,ombros:100,pernas:100,bracos:100,peso:100,camisa:0,corCamisa:0,calca:0,corCalca:2,calcado:0,bone:0,oculos:0,mochila:0,relogio:0};

// Geometria orgânica revolucionada (Lathe) para evitar formas de caixas/cilindros rígidos
function perfilLathe(pts, segs=20){
  return new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)), segs);
}

function pessoa(a){
  a={...BASE,...a};
  const g=new THREE.Group();
  const peleMat=TEX.peleMat(PELES[a.pele]);
  const fioMat=mat(FIOS[a.corCabelo],.58,.08);
  const panoMat=TEX.tecido(PANOS[a.corCamisa]);
  const jeansMat=TEX.tecido(PANOS[a.corCalca]);
  const couroMat=mat(a.calcado?"#2c1b10":"#ececec",.42,.08);
  const solaMat=mat("#1a1a1a",.85,.02);

  const P=(geo,m,x,y,z,pai=g,s)=>{
    const o=new THREE.Mesh(geo,m);
    o.position.set(x,y,z);
    if(s)o.scale.set(...s);
    o.castShadow=o.receiveShadow=true;
    pai.add(o);
    return o;
  };
  const E=(r,t=0,f=3.15)=>new THREE.SphereGeometry(r,24,18,0,6.29,t,f);

  const lp=a.peso/100,om=a.ombros/100,perna=.92*a.pernas/100,braco=.68*a.bracos/100,quad=perna+.04;

  // Tronco anatômico esculpido com cintura, peitoral e ombros arredondados
  const torsoGeo=perfilLathe([
    [0.01, -0.04],
    [0.185*lp, 0.0],
    [0.175*lp, 0.16],
    [0.165*lp, 0.30],
    [0.215*om, 0.48],
    [0.245*om, 0.62],
    [0.14*om,  0.71],
    [0.075,    0.74]
  ], 24);
  P(torsoGeo, panoMat, 0, quad, 0, g, [1.05, 1, 0.72]);

  // Quadril / calça superior com volume natural
  const quadrilGeo=perfilLathe([
    [0.01, -0.10],
    [0.16*lp, -0.06],
    [0.195*lp, 0.03],
    [0.185*lp, 0.11],
    [0.01, 0.12]
  ], 22);
  P(quadrilGeo, jeansMat, 0, quad, 0, g, [1.05, 1, 0.76]);

  // Detalhes da roupa: gola, zíper/costura de jaqueta ou capuz de moletom
  P(new THREE.TorusGeometry(0.088, 0.014, 10, 24), panoMat, 0, quad+.725, 0.01, g).rotation.x=Math.PI/2.15;
  if(a.camisa==1){
    P(new THREE.CylinderGeometry(0.008,0.008,0.62,8), mat("#d8d8d8",.35,.6), 0, quad+.36, 0.168*lp, g);
    for(const s of [-1,1]){
      const lapela=new THREE.Mesh(new THREE.BoxGeometry(0.055,0.22,0.015), panoMat);
      lapela.position.set(s*0.045, quad+.60, 0.155*lp);
      lapela.rotation.set(-0.18, s*0.25, -s*0.22);
      g.add(lapela);
    }
  }
  if(a.camisa==2){
    const capuz=P(E(0.165, 0.2, 2.2), panoMat, 0, quad+.71, -0.11, g, [1.05, .85, .95]);
    capuz.rotation.x=0.55;
  }

  // Pescoço anatômico
  const pescGeo=perfilLathe([[0.072,0],[0.064,0.08],[0.068,0.16]], 18);
  P(pescGeo, peleMat, 0, quad+.72, 0.005);

  // Cabeça esculpida com crânio, maçãs do rosto e queixo suave
  const cab=new THREE.Group();
  cab.position.set(0, quad+1.02, 0.01);
  g.add(cab);

  const [sx,sy,qx]=[[1,1.14,.72],[1.08,1.05,.84],[.92,1.22,.58],[1,1.1,.95],[1.04,1.16,.5],[.96,1.08,.75]][a.rosto];
  const cranioGeo=perfilLathe([
    [0.005, -0.185],
    [0.065*qx, -0.165],
    [0.125*qx, -0.115],
    [0.168, -0.045],
    [0.185, 0.025],
    [0.182, 0.095],
    [0.145, 0.155],
    [0.08,  0.185],
    [0.005, 0.195]
  ], 28);
  P(cranioGeo, peleMat, 0, 0, 0, cab, [sx, sy, 1.04]);

  // Olhos com globo ocular, íris, pupila, pálpebra e sobrancelha curva
  const [ow,oh]=[[1,.72],[1,1],[1.25,.58],[.84,.86],[1.16,.8]][a.olhos];
  const [bw,bh,ba]=[[1,1,0],[1,1.7,0],[1,1,.22],[1,1,-.18],[1.25,1.3,.1],[.75,.85,.08]][a.sobrancelha];
  const irisMat=mat(["#3b2314","#1d1d1d","#2f6fb5","#3f7d4a","#8a6a2f"][a.corOlhos],.2,.1);
  const escleraMat=mat("#f5f5f3",.25,.02);
  const pupilaMat=mat("#0c0c0c",.15,.1);

  for(const s of [-1,1]){
    P(E(.028), escleraMat, s*.066, .022, .168, cab, [ow, oh, .55]);
    P(E(.014), irisMat, s*.065, .022, .181, cab, [1, 1, .45]);
    P(E(.007), pupilaMat, s*.065, .022, .186, cab, [1, 1, .4]);
    // Pálpebra superior
    const palp=P(E(.03, 0, 1.5), peleMat, s*.066, .026, .169, cab, [ow*1.04, oh*1.02, .6]);
    palp.rotation.x=-0.2;
    // Sobrancelha esculpida
    const sob=P(new THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(.006*bh, .048*bw, 4, 8) : new THREE.CylinderGeometry(.006*bh,.005*bh,.055*bw,8), fioMat, s*.068, .068, .178, cab);
    sob.rotation.z=Math.PI/2 + s*ba;
    sob.rotation.y=-s*0.25;
    // Orelhas com hélice arredondada
    const [or,oy]=[[.034,1.3],[.046,1.2],[.028,1.3],[.04,1.6]][a.orelhas];
    const orelha=P(new THREE.TorusGeometry(or*.7, or*.32, 8, 16), peleMat, s*.178*sx, -.005, -.01, cab, [.55, oy, .85]);
    orelha.rotation.y=Math.PI/2 - s*0.25;
  }

  // Nariz esculpido (dorso + ponta arredondada)
  const [nw,nh,nz]=[[1,1,1],[1.4,1,1],[.75,1,1],[1,1.35,1],[1,.75,1],[1.1,1.1,1.45]][a.nariz];
  const dorso=P(new THREE.CylinderGeometry(.011*nw, .018*nw, .065*nh, 10), peleMat, 0, -.015, .182, cab, [1, 1, nz]);
  dorso.rotation.x=-0.24;
  P(E(.021), peleMat, 0, -.042, .192, cab, [nw*1.1, nh*.85, nz*1.1]);

  // Lábios superior e inferior naturais
  const [mw,mh]=[[1,1],[1.3,1],[.75,1.2],[1,1.6],[1.15,.7]][a.boca];
  const bocaMat=mat("#a65350",.45,.02);
  P(new THREE.TorusGeometry(.024*mw, .007*mh, 8, 16, Math.PI), bocaMat, 0, -.092, .166, cab, [1, .65, .7]).rotation.x=Math.PI+.25;
  P(E(.024), bocaMat, 0, -.103, .164, cab, [1.25*mw, .32*mh, .55]);

  // Cabelos volumosos com camadas orgânicas
  const topo=(r,t,m=fioMat,y=.02)=>P(E(r,0,t),m,0,y,-.015,cab,[sx*1.03,sy*1.02,1.06]).rotation.x=-.35;
  const h=a.cabelo;
  if(h>0)topo(.194,h==1?1.18:1.48);
  if(h==2){
    for(let i=-3;i<=3;i++)P(E(.048),fioMat,i*.038,.16,.11,cab,[1,.8,1.2]);
  }
  if(h==3)for(let i=0;i<55;i++){
    const u=i*2.4,v=i/55*1.35;
    P(E(.044),fioMat,Math.sin(v)*Math.cos(u)*.195*sx,Math.cos(v)*.21+.02,Math.sin(v)*Math.sin(u)*.19-.04,cab);
  }
  if(h==4||h==5){
    const comp=h==4?.26:.52;
    const fioLongo=perfilLathe([[.185,comp/2],[.198,0],[.215,-comp/2]], 22);
    P(fioLongo,fioMat,0,h==4?-.04:-.16,-.06,cab,[sx*1.04,1,.88]);
  }
  if(h==6)P(E(.082),fioMat,0,.20,-.13,cab,[1,.9,1]);
  if(h==7){
    const rabo=perfilLathe([[.048,.18],[.036,0],[.018,-.22]], 14);
    P(rabo,fioMat,0,-.09,-.22,cab).rotation.x=.38;
  }
  if(h==8)P(E(.205),fioMat,0,.13,-.06,cab,[1.12,.92,1.04]);
  if(h==9)for(let i=0;i<6;i++)P(E(.052),fioMat,0,.21-.015*i,-.11+.045*i,cab,[.75,1.25,1.1]);

  // Acessórios curvos ajustados ao corpo sem flutuarem
  if(a.bone){
    const boneMat=TEX.tecido(PANOS[a.bone]);
    topo(.205,1.22,boneMat,.038);
    const abaBone=new THREE.Mesh(new THREE.CylinderGeometry(.16,.18,.016,20,1,false,-Math.PI/3,Math.PI*2/3),boneMat);
    abaBone.position.set(0,.105,.165);abaBone.rotation.x=.18;cab.add(abaBone);
  }
  if(a.oculos){
    const armacao=mat("#181818",.25,.75);
    for(const s of [-1,1]){
      P(new THREE.TorusGeometry(.042,.0055,10,a.oculos==1?24:4),armacao,s*.066,.022,.198,cab);
      const haste=P(new THREE.CylinderGeometry(.003,.003,.15,6),armacao,s*.108,.024,.125,cab);
      haste.rotation.x=Math.PI/2;
    }
    P(new THREE.CylinderGeometry(.004,.004,.032,8),armacao,0,.028,.198,cab).rotation.z=Math.PI/2;
  }
  if(a.mochila){
    const mochMat=TEX.tecido(PANOS[a.mochila]);
    const bolsa=P(E(.21),mochMat,0,quad+.38,-.21,g,[.95,1.25,.58]);
    bolsa.rotation.x=-.08;
    P(E(.15),mochMat,0,quad+.29,-.26,g,[.9,.85,.45]);
    for(const s of [-1,1]){
      const alca=P(new THREE.TorusGeometry(.18,.018,8,18,Math.PI),mochMat,s*.12,quad+.48,-.06,g,[.45,1.35,1.1]);
      alca.rotation.y=Math.PI/2;
    }
  }

  const membro=(x,y)=>{const p=new THREE.Group();p.position.set(x,y,0);g.add(p);return p;};

  // Pernas esculpidas (coxa, joelho, panturrilha e sapato ergonômico)
  const pernaGeo=perfilLathe([
    [0.01, -perna],
    [0.056, -perna+.04],
    [0.068, -perna*.48],
    [0.062, -perna*.42],
    [0.088*lp, -perna*.15],
    [0.098*lp, 0.0],
    [0.01, 0.02]
  ], 18);

  g.membros=[-1,1].map(s=>{
    const p=membro(s*.105*lp,quad);
    P(pernaGeo, a.calca?peleMat:jeansMat, 0, 0, 0, p);
    if(a.calca){
      const bermudaGeo=perfilLathe([
        [0.092*lp, -perna*.48],
        [0.096*lp, -perna*.2],
        [0.104*lp, 0.0]
      ], 18);
      P(bermudaGeo, jeansMat, 0, 0, 0, p);
    }
    // Calçado arredondado com sola
    P(E(.072), couroMat, 0, -perna+.028, .042, p, [.95, a.calcado?.58:.75, 1.75]);
    P(E(.074), solaMat, 0, -perna+.005, .042, p, [.98, .25, 1.78]);
    return p;
  });

  // Braços articulados com ombro, antebraço, manga e mão com dedos
  const bracoGeo=perfilLathe([
    [0.036, -braco],
    [0.044, -braco*.52],
    [0.042, -braco*.45],
    [0.056*lp, -braco*.12],
    [0.062*lp, 0.0],
    [0.01, 0.02]
  ], 16);

  g.membros.push(...[1,-1].map(s=>{
    const p=membro(s*(.235*om+.048), quad+.61);
    const mangaLonga=a.camisa==1||a.camisa==2;
    P(bracoGeo, peleMat, 0, 0, 0, p);
    if(a.camisa!=3){
      const c=mangaLonga?braco*.90:braco*.38;
      const mangaGeo=perfilLathe([
        [0.052*lp, -c],
        [0.062*lp, -c*.4],
        [0.068*lp, 0.01]
      ], 16);
      P(mangaGeo, panoMat, 0, 0, 0, p);
    }
    // Palma da mão + dedos arredondados + polegar
    P(E(.042), peleMat, 0, -braco-.028, 0, p, [.65, 1.15, .95]);
    for(let i=0;i<4;i++){
      const dedo=P(new THREE.CylinderGeometry(.0075,.006,.055,8), peleMat, 0, -braco-.088, -.024+i*.016, p);
      dedo.rotation.z=s*0.08;
    }
    const pol=P(new THREE.CylinderGeometry(.0085,.007,.042,8), peleMat, -s*.018, -braco-.045, .034, p);
    pol.rotation.x=0.55;
    if(s<0&&a.relogio)P(new THREE.TorusGeometry(.044,.008,8,18), mat("#d4af37",.25,.85), 0, -braco+.035, 0, p).rotation.x=Math.PI/2;
    return p;
  }));

  g.scale.setScalar(a.altura/100);
  return g;
}

const andar=(p,t,v,f=9)=>p.mixer?animar(p,t,v,f):p.membros.forEach((m,i)=>m.rotation.x=v?Math.sin(t*f)*(i%2?-.6:.6):0);
function animar(p,t,v,f){
  const quer=v?(f>10&&p.corrida)||p.passo:p.parado;
  if(quer!==p.atual){if(p.atual)p.atual.fadeOut(.2);if(quer)quer.reset().fadeIn(.2).play();p.atual=quer;}
  p.mixer.update(Math.min(.05,t-(p.antes||t)));p.antes=t;
}
