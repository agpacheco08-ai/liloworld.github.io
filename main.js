const $=id=>document.getElementById(id);
let salvo=null;try{salvo=JSON.parse(localStorage.getItem("lilo"))}catch(e){}
if(salvo){Object.assign(ap,salvo.ap);for(const k of ["nome","sobrenome","apelido"])$(k).value=salvo[k]||"";}
let fechar;
try{fechar=criador();$("erro").textContent="";}catch(e){$("erro").textContent="Não foi possível iniciar o 3D: "+e.message;}
$("criar").onsubmit=e=>{
  e.preventDefault();
  if(!$("nome").value.trim()){$("erro").textContent="Digite o nome na aba Informações.";return;}
  try{fechar();iniciar();}catch(x){$("criar").hidden=false;$("erro").textContent="Erro ao entrar: "+x.message;}
};
function iniciar(){
  const d={dinheiro:0,x:0,z:0,...salvo};
  for(const k of ["nome","sobrenome","apelido"])d[k]=$(k).value.trim();
  d.ap={...ap};try{localStorage.setItem("lilo",JSON.stringify(d))}catch(e){}
  $("criar").hidden=true;$("hud").hidden=false;$("toque").hidden=!("ontouchstart" in window);
  const ren=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
  ren.setPixelRatio(Math.min(devicePixelRatio,1.75));
  ren.shadowMap.enabled=true;
  ren.shadowMap.type=THREE.PCFSoftShadowMap;
  ren.toneMapping=THREE.ACESFilmicToneMapping;
  ren.toneMappingExposure=1.08;
  document.body.prepend(ren.domElement);

  // Ambiente PBR sutil para reflexos em carros e vidros
  try{
    const pmrem=new THREE.PMREMGenerator(ren);
    const envScene=new THREE.Scene();
    envScene.add(new THREE.HemisphereLight(0xdff0ff,0x495b3c,1.6));
    scene.environment=pmrem.fromScene(envScene).texture;
  }catch(e){}

  scene.fog=new THREE.FogExp2(0x8fcaf5,0.0042);

  const cam=new THREE.PerspectiveCamera(65,1,.1,350);
  const ajustar=()=>{ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();};
  onresize=ajustar;ajustar();
  const eu=modelo||pessoa(d.ap);eu.rotation.y=0;eu.position.set(d.x,0,d.z);scene.add(eu);
  const bots=Array.from({length:20},(_,i)=>{
    const b=pessoa(Object.fromEntries([["pele",8],["cabelo",10],["corCabelo",6],["rosto",6],["corCamisa",8],["corCalca",8]].map(([k,n])=>[k,Math.random()*n|0])));
    b.position.set((i%5-2)*48+(i%2?7:-7),0,Math.random()*200-100);b.dir=i%3?1:-1;scene.add(b);return b;
  });
  const alvo=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,6,20,1,true),new THREE.MeshBasicMaterial({color:0xffd34d,transparent:true,opacity:.55,side:THREE.DoubleSide}));
  scene.add(alvo);
  const novaEntrega=()=>alvo.position.set(((Math.random()*5|0)-2)*48,3,Math.random()*200-100);
  novaEntrega();
  const teclas={},joy={x:0,y:0};let carro=null,yaw=0,arrasto=null,antes=0,salvar=0;
  const acao=()=>{
    if(carro){
      const p=carro.g.position,a=carro.g.rotation.y;
      const lado=[1,-1].map(s=>[p.x+Math.cos(a)*2.4*s,p.z-Math.sin(a)*2.4*s]).find(([x,z])=>!colide(x,z,.4));
      if(!lado)return;
      eu.position.set(lado[0],0,lado[1]);eu.visible=true;carro.v=0;carro=null;
    }else{
      carro=carros.find(c=>c.g.position.distanceTo(eu.position)<4)||null;
      if(carro)eu.visible=false;
    }
  };
  onkeydown=e=>{teclas[e.code]=true;if(e.code=="KeyE"&&!e.repeat)acao();};
  onkeyup=e=>teclas[e.code]=false;onblur=()=>{for(const k in teclas)teclas[k]=false;};
  $("acao").onclick=acao;
  let correndo=false;$("correr").onclick=e=>{correndo=!correndo;e.target.textContent=correndo?"Andar":"Correr";};
  const c=ren.domElement;
  c.onpointerdown=e=>{arrasto=e.clientX;c.setPointerCapture(e.pointerId);};
  c.onpointermove=e=>{if(arrasto!==null){yaw-=(e.clientX-arrasto)*.006;arrasto=e.clientX;}};
  c.onpointerup=c.onpointercancel=()=>arrasto=null;
  const j=$("joy"),mover=e=>{
    const r=j.getBoundingClientRect(),lim=v=>Math.max(-1,Math.min(1,v/45));
    joy.x=lim(e.clientX-r.left-60);joy.y=lim(e.clientY-r.top-60);
    j.firstChild.style.transform=`translate(${joy.x*35}px,${joy.y*35}px)`;
  };
  j.onpointerdown=e=>{j.setPointerCapture(e.pointerId);mover(e);};
  j.onpointermove=e=>{if(j.hasPointerCapture(e.pointerId))mover(e);};
  j.onpointerup=j.onpointercancel=()=>{joy.x=joy.y=0;j.firstChild.style.transform="";};
  d.meus=d.meus||[];d.banco=d.banco||0;d.emprego=d.emprego||0;
  const EMPREGOS=[["Entregador",50],["Motorista",60],["Jardineiro",55],["Garçom",65],["Mecânico",80],["Chef",90]];
  const NEG=[["Cafeteria",1000,10],["Oficina",3000,35],["Supermercado",8000,100],["Concessionária",20000,280]];
  const vaga=n=>criarCarro(MODELOS[d.meus[n]],[4,-4,52,-44][n/14|0],18+n%14*7);
  d.meus.forEach((_,n)=>vaga(n));

  // Cachorro com corpo arredondado e orelhas caídas
  const cao=new THREE.Group();scene.add(cao);cao.visible=!!d.cao;cao.position.copy(eu.position);
  const peloCao=mat(0x9a6b3f,.82,.02),focinhoCao=mat(0x4a321d,.7,.05);
  const corpoCao=new THREE.Mesh(new THREE.SphereGeometry(.26,14,12),peloCao);corpoCao.scale.set(.85,.85,1.65);corpoCao.position.set(0,.42,0);corpoCao.castShadow=true;cao.add(corpoCao);
  const cabCao=new THREE.Mesh(new THREE.SphereGeometry(.18,14,12),peloCao);cabCao.position.set(0,.66,.42);cabCao.castShadow=true;cao.add(cabCao);
  const focCao=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),focinhoCao);focCao.scale.set(.9,.75,1.3);focCao.position.set(0,.61,.58);cao.add(focCao);
  for(const sx of [-.14,.14]){
    const or=new THREE.Mesh(new THREE.SphereGeometry(.06,8,8),focinhoCao);or.scale.set(.5,1.6,.9);or.position.set(sx,.64,.38);cao.add(or);
  }
  for(const x of [-.12,.12])for(const z of [-.26,.26]){
    const pata=new THREE.Mesh(new THREE.CylinderGeometry(.045,.038,.3,8),focinhoCao);pata.position.set(x,.15,z);pata.castShadow=true;cao.add(pata);
  }

  // Casa do jogador com varanda, janelas e telhado inclinado
  const casa=()=>{
    const gCasa=new THREE.Group();gCasa.position.set(18,0,7);
    bloco(7,3.6,6,0,0,1.8,0,gCasa,TEX.fachada(0xf2e2c4,1));
    const telh=new THREE.Mesh(new THREE.ConeGeometry(5.4,2.1,4),mat(0xa8432f,.8,.05));
    telh.rotation.y=Math.PI/4;telh.position.y=4.65;telh.castShadow=true;gCasa.add(telh);
    bloco(1.2,2.2,.15,0,0,1.1,3.02,gCasa,mat(0x5c3a21,.7,.1));
    for(const sx of [-2,2])bloco(1.3,1.1,.15,0,sx,1.9,3.02,gCasa,TEX.vidroPredio(true));
    scene.add(gCasa);
    solidos.push({x:18,z:7,r:3.6});
  };
  if(d.casa)casa();

  const pagar=v=>{if(d.dinheiro<v){aviso("Dinheiro insuficiente");return false;}d.dinheiro-=v;return true;};
  const aviso=t=>$("aviso").textContent=t;
  const gravar=()=>{try{localStorage.setItem("lilo",JSON.stringify(d))}catch(e){}};
  function aba(nome){
    const l=$("lista");l.textContent="";aviso("");
    const item=(texto,fn)=>{const b=document.createElement("button");b.textContent=texto;b.onclick=()=>{fn();gravar();};l.append(b);};
    if(nome=="Carros")MODELOS.forEach((m,n)=>item(`${m.nome}, R$ ${m.preco}${d.meus.includes(n)?" (seu)":""}`,()=>{
      if(!d.meus.includes(n)&&pagar(m.preco)){d.meus.push(n);vaga(d.meus.length-1);aba(nome);aviso("Carro na rua central, perto da sua largada");}}));
    if(nome=="Trabalhos")EMPREGOS.forEach(([e,s],n)=>item(`${e}: R$ ${s} por missão${n==d.emprego?" (atual)":""}`,()=>{d.emprego=n;aba(nome);}));
    if(nome=="Empresas")NEG.forEach(([e,p,renda])=>item(d.empresa==e?`${e} (sua, R$ ${renda} a cada 30 s)`:`Abrir ${e}: R$ ${p}`,()=>{
      if(d.empresa!=e&&pagar(p)){d.empresa=e;d.renda=renda;aba(nome);}}));
    if(nome=="Banco"){
      const ver=()=>{aba(nome);aviso(`Saldo no banco: R$ ${d.banco}`);};
      item("Depositar tudo",()=>{d.banco+=d.dinheiro;d.dinheiro=0;ver();});item("Sacar tudo",()=>{d.dinheiro+=d.banco;d.banco=0;ver();});
      aviso(`Saldo no banco: R$ ${d.banco}`);
    }
    if(nome=="Vida"){
      item(d.casa?"Você já tem casa":"Comprar casa: R$ 5000",()=>{if(!d.casa&&pagar(5000)){d.casa=1;casa();aba(nome);}});
      item(d.cao?"Seu cachorro está com você":"Adotar cachorro: R$ 100",()=>{if(!d.cao&&pagar(100)){d.cao=1;cao.visible=true;cao.position.copy(eu.position);aba(nome);}});
    }
  }
  $("celular").hidden=false;
  $("celular").onclick=()=>{$("tel").hidden=!$("tel").hidden;aba("Trabalhos");};
  for(const n of ["Trabalhos","Carros","Empresas","Banco","Vida"]){const b=document.createElement("button");b.textContent=n;b.onclick=()=>aba(n);$("abas").append(b);}
  let renda=0;
  const corNoite=new THREE.Color(0x0b1430),corDia=new THREE.Color(0x8fcaf5);
  ren.setAnimationLoop(ms=>{
    const t=ms/1000,dt=Math.min(.05,t-antes);antes=t;
    const f=(teclas.KeyW?1:0)-(teclas.KeyS?1:0)-joy.y,l=(teclas.KeyD?1:0)-(teclas.KeyA?1:0)+joy.x;
    if(carro){
      dirigir(carro,f,-l,dt);eu.position.copy(carro.g.position);
      yaw+=Math.atan2(Math.sin(carro.g.rotation.y-yaw),Math.cos(carro.g.rotation.y-yaw))*dt*3;
    }else{
      const mx=Math.sin(yaw)*f-Math.cos(yaw)*l,mz=Math.cos(yaw)*f+Math.sin(yaw)*l,n=Math.hypot(mx,mz);
      if(n>.1){
        const v=(teclas.ShiftLeft||correndo?10:6)*dt/Math.max(1,n),x=eu.position.x+mx*v,z=eu.position.z+mz*v;
        if(!colide(x,eu.position.z,.4))eu.position.x=x;
        if(!colide(eu.position.x,z,.4))eu.position.z=z;
        eu.rotation.y=Math.atan2(mx,mz);
      }
      andar(eu,t,n>.1,teclas.ShiftLeft||correndo?13:9);
    }
    for(const b of bots){
      const visivel=Math.abs(b.position.x-eu.position.x)<125&&Math.abs(b.position.z-eu.position.z)<125;
      b.visible=visivel;
      b.position.z+=b.dir*2*dt;if(Math.abs(b.position.z)>110)b.dir*=-1;b.rotation.y=b.dir>0?0:Math.PI;
      if(visivel)andar(b,t,true);
    }
    alvo.rotation.y=t*1.5;
    if(Math.hypot(eu.position.x-alvo.position.x,eu.position.z-alvo.position.z)<3){d.dinheiro+=EMPREGOS[d.emprego][1];novaEntrega();}
    renda+=dt;if(renda>30){renda=0;d.dinheiro+=d.renda||0;}
    if(d.cao&&cao.position.distanceTo(eu.position)>2){cao.lookAt(eu.position.x,0,eu.position.z);cao.position.lerp(eu.position,Math.min(1,dt*2));cao.position.y=0;}
    const hora=(8+t/20)%24,luz=Math.max(.08,Math.sin((hora-6)/12*Math.PI));
    const noite=luz<.35;
    sol.intensity=luz*1.15;ceu.intensity=.28+luz*.52;
    const ceuAtual=corNoite.clone().lerp(corDia,luz);
    scene.background=ceuAtual;
    if(scene.fog)scene.fog.color.copy(ceuAtual);
    for(const b of luzesNoturnas)b.material.emissiveIntensity=noite?1.4:0;
    for(const fm of faroisCarros)fm.emissiveIntensity=noite?1.6:.4;
    sol.position.set(eu.position.x+40,70,eu.position.z+20);sol.target.position.copy(eu.position);
    const dist=carro?12:7;
    cam.position.set(eu.position.x-Math.sin(yaw)*dist,eu.position.y+(carro?6:4),eu.position.z-Math.cos(yaw)*dist);
    cam.lookAt(eu.position.x,1.6,eu.position.z);
    $("info").textContent=`${d.nome} | R$ ${d.dinheiro} | ${String(hora|0).padStart(2,"0")}h | ${carro?carro.nome:"A pé"}`;
    $("missao").textContent=`${EMPREGOS[d.emprego][0]}: vá até o marco amarelo (${Math.round(eu.position.distanceTo(alvo.position))} m). Pedestres são bots.`;
    if(t-salvar>2){salvar=t;d.x=eu.position.x;d.z=eu.position.z;try{localStorage.setItem("lilo",JSON.stringify(d))}catch(e){}}
    ren.render(scene,cam);
  });
}
