const ap={...BASE};
const num=n=>[...Array(n).keys()];
const G=(k,nome,op)=>({k,nome,op});
const ABAS={"Informações":[],Rosto:[G("rosto","Formato",num(6)),G("pele","Pele",PELES)],Cabelo:[G("cabelo","Penteado",num(10)),G("corCabelo","Cor",FIOS)],Sobrancelhas:[G("sobrancelha","Modelo",num(6))],Olhos:[G("olhos","Formato",num(5)),G("corOlhos","Cor",["#3b2314","#1d1d1d","#2f6fb5","#3f7d4a","#8a6a2f"])],Nariz:[G("nariz","Modelo",num(6))],Boca:[G("boca","Modelo",num(5))],Orelhas:[G("orelhas","Modelo",num(4))],
Corpo:[["altura","Altura"],["ombros","Ombros"],["pernas","Pernas"],["bracos","Braços"],["peso","Largura"]].map(([k,n])=>G(k,n)),
Roupas:[G("camisa","Parte de cima",["Camiseta","Jaqueta","Moletom","Regata"]),G("corCamisa","Cor de cima",PANOS),G("calca","Parte de baixo",["Calça","Bermuda"]),G("corCalca","Cor de baixo",PANOS),G("calcado","Calçado",["Tênis","Sapato"])],
"Acessórios":[G("bone","Boné",num(8)),G("oculos","Óculos",["Sem","Redondo","Quadrado"]),G("mochila","Mochila",num(8)),G("relogio","Relógio",["Sem","Com"])]};
function criador(){
  const $=id=>document.getElementById(id);
  const estudio=(canvas,w,h)=>{
    const ren=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
    ren.setSize(w,h,false);
    ren.shadowMap.enabled=true;
    ren.toneMapping=THREE.ACESFilmicToneMapping;
    ren.toneMappingExposure=1.12;
    const cena=new THREE.Scene();
    const luz=new THREE.DirectionalLight(0xfff2e0,.95);luz.position.set(2,4,3);luz.castShadow=true;
    const contra=new THREE.DirectionalLight(0x88bbee,.45);contra.position.set(-2.5,2.5,-2.5);
    cena.add(new THREE.HemisphereLight(0xffffff,0x334455,.7),luz,contra);
    return {ren,cena,cam:new THREE.PerspectiveCamera(30,w/h,.1,50)};
  };
  const vista=estudio($("modelo"),600,800),mini=estudio(document.createElement("canvas"),120,120);
  let boneco,giro=0,arrasto=null;
  const limpar=o=>o.traverse(x=>{if(x.geometry)x.geometry.dispose();});
  const atualizar=()=>{if(boneco){vista.cena.remove(boneco);if(boneco!==modelo)limpar(boneco);}boneco=modelo||pessoa(ap);vista.cena.add(boneco);};
  function foto(k,v,aba){
    const p=pessoa({...ap,[k]:v});mini.cena.add(p);
    const corpo=aba=="Roupas"||k=="mochila",y=corpo?1.2:(.96+.92*ap.pernas/100+.08)*ap.altura/100;
    p.rotation.y=k=="mochila"?2.6:k=="orelhas"?.7:0;
    mini.cam.position.set(0,y,corpo?4:1.5);mini.cam.lookAt(0,y,0);mini.ren.render(mini.cena,mini.cam);
    const url=mini.ren.domElement.toDataURL();mini.cena.remove(p);limpar(p);return url;
  }
  function abrir(aba){
    const l=$("opcoes");l.textContent="";
    for(const b of $("menu").children)b.classList.toggle("sel",b.textContent==aba);
    $("campos").hidden=aba!="Informações";
    for(const {k,nome,op} of ABAS[aba]){
      const t=document.createElement("h2");t.textContent=nome;l.append(t);
      if(!op){const r=document.createElement("input");r.type="range";r.min=85;r.max=115;r.value=ap[k];r.oninput=()=>{ap[k]=+r.value;atualizar();};l.append(r);continue;}
      const grade=document.createElement("div");grade.className="grade";l.append(grade);
      op.forEach((o,v)=>{
        const b=document.createElement("button");b.type="button";b.className=ap[k]==v?"sel":"";b.ariaLabel=`${nome} ${v+1}`;
        if(typeof o=="string"&&o[0]=="#")b.style.background=o;
        else{const i=new Image();i.src=foto(k,v,aba);b.append(i);if(typeof o=="string")b.append(o);}
        b.onclick=()=>{ap[k]=v;atualizar();abrir(aba);};grade.append(b);
      });
    }
  }
  for(const n in ABAS){const b=document.createElement("button");b.type="button";b.textContent=n;b.onclick=()=>abrir(n);$("menu").append(b);}
  const c=$("modelo");
  c.onpointerdown=e=>{arrasto=e.clientX;c.setPointerCapture(e.pointerId);};
  c.onpointermove=e=>{if(arrasto!==null){giro+=(e.clientX-arrasto)*.012;arrasto=e.clientX;}};
  c.onpointerup=c.onpointercancel=()=>arrasto=null;
  const mostrar=msg=>{$("erro").textContent=msg;atualizar();};
  $("arquivo").onchange=e=>{const f=e.target.files[0];if(f){$("erro").textContent="Carregando modelo...";usarModelo(URL.createObjectURL(f),f.name.split(".").pop().toLowerCase(),mostrar);}};
  for(const x of ["glb","fbx"])fetch("assets/models/personagem."+x,{method:"HEAD"}).then(r=>{if(r.ok&&!modelo)usarModelo("assets/models/personagem."+x,x,mostrar);}).catch(()=>{});
  atualizar();abrir("Informações");
  vista.ren.setAnimationLoop(()=>{
    const z=$("zoom").value/100,y=1.05+z*(.8*ap.altura/100);
    boneco.rotation.y=giro;if(boneco.mixer)andar(boneco,performance.now()/1000,!boneco.parado);vista.cam.position.set(0,y,4.6-z*3.3);vista.cam.lookAt(0,y,0);vista.ren.render(vista.cena,vista.cam);
  });
  return ()=>{vista.ren.setAnimationLoop(null);mini.ren.dispose();};
}
