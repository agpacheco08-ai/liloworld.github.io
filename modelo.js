let modelo=null;
function usarModelo(url,ext,pronto){
  const erro=()=>pronto("Não consegui abrir esse modelo.");
  const montar=(obj,clips)=>{
    const caixa=new THREE.Box3().setFromObject(obj),alt=caixa.max.y-caixa.min.y||1;
    obj.scale.multiplyScalar(1.8/alt);obj.position.y=-caixa.min.y*1.8/alt;
    obj.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;}});
    const g=new THREE.Group();g.add(obj);g.membros=[];g.mixer=new THREE.AnimationMixer(obj);
    const acha=re=>{const c=clips.find(c=>re.test(c.name));return c&&g.mixer.clipAction(c);};
    g.parado=acha(/idle|parad/i);g.passo=acha(/walk|andar/i)||(clips[0]&&g.mixer.clipAction(clips[0]));g.corrida=acha(/run|corr/i);
    modelo=g;pronto("");
  };
  if(ext=="fbx")new THREE.FBXLoader().load(url,o=>montar(o,o.animations),undefined,erro);
  else new THREE.GLTFLoader().load(url,o=>montar(o.scene,o.animations),undefined,erro);
}
