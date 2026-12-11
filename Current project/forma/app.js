import * as THREE from 'forma/vendor/three.module.js';
import {OrbitControls} from 'forma/vendor/OrbitControls.js';
import {createFocus} from 'forma/focus.js';
import {createDisplay} from 'forma/display.js';
import {createKnowledge} from 'forma/knowledge.js';
import {createAnnotations} from 'forma/annotations.js';
import {createOnboarding} from 'forma/onboarding.js';
import {createPanels} from 'forma/panels.js';

import {parts} from 'forma/parts.js';
import {modelLibrary,tissueIndex,loadChoice,instantiate} from 'forma/assets.js';
import {getLanguage,t,setLanguage,translateStatic,localizedModel} from 'forma/i18n.js';
const $=id=>document.getElementById(id),host=$('canvasHost');
createPanels();
const systems=[
 {title:'Skeleton',icon:'◇',description:'Explore the supplied bones and dental structures, with their original surface detail.'},
 {title:'Muscles',icon:'⌁',description:'Named muscles from the supplied limb models. Select a structure to examine it closely.'},
 {title:'Nerves',icon:'⌘',description:'Peripheral nerve pathways preserved from the supplied hand and limb models.'},
 {title:'Blood vessels',icon:'⑂',description:'Explore the supplied arteries and veins in their original anatomical arrangement.'},
 {title:'Connective tissue',icon:'⋈',description:'Ligaments, tendons, cartilage, and other supporting structures from the source models.'},
 {title:'Brain',icon:'◒',description:'Explore 89 named structures from your brain atlas, including cortical regions, deep structures, and the brainstem.'},
 {title:'Organs',icon:'◈',description:'Explore the supplied Z-Anatomy organs, including digestive, respiratory, urinary, and heart structures.'},
 {title:'Overview of the body',icon:'✳',description:'All seven layers together. Transparent outer structures reveal the organs, brain, vessels, and nerves. Select any structure to focus on it.'}
];
const systemNameKeys=['system.skeleton','system.muscles','system.nerves','system.vessels','system.connective','system.brain','system.organs','system.overview'];
const systemDescriptionKeys=['system.desc.skeleton','system.desc.muscles','system.desc.nerves','system.desc.vessels','system.desc.connective','system.desc.brain','system.desc.organs','system.desc.overview'];
let renderer;
try {renderer = new THREE.WebGLRenderer({antialias:true,alpha:true});}
catch(error){$('loading').textContent='3D rendering is unavailable. Open this preview in a browser with WebGL enabled.';throw error;}
renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
renderer.setClearColor(0xf4f5ef,0);
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=.9;
host.appendChild(renderer.domElement);
renderer.domElement.setAttribute('aria-label','Interactive 3D anatomy. Select a structure to zoom in, or use the layer slider on the left.');
renderer.domElement.setAttribute('role','img');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36,1,.1,100);
const controls = new OrbitControls(camera,renderer.domElement);
controls.enableDamping=true; controls.dampingFactor=.065; controls.enablePan=false;
controls.minDistance=6;controls.maxDistance=24;
controls.minPolarAngle=.28;controls.maxPolarAngle=Math.PI-.28;
controls.rotateSpeed=.65;controls.zoomSpeed=.7;
scene.add(new THREE.HemisphereLight(0xf7f7e9,0x66806c,1.8));
const key=new THREE.DirectionalLight(0xffe1bf,2.2);key.position.set(-4,7,7);scene.add(key);
const fill=new THREE.DirectionalLight(0xd9eddf,1);fill.position.set(5,3,-4);scene.add(fill);
const front=new THREE.DirectionalLight(0xffffff,.5);front.position.set(2,0,8);scene.add(front);


const body=new THREE.Group();body.position.y=-3.95;scene.add(body);
const layers=systems.map(()=>{const g=new THREE.Group();body.add(g);return g;});
const reference=new THREE.Group();body.add(reference);
const floor=new THREE.Group();scene.add(floor);floor.position.y=-3.95;
for(const radius of [1.2,1.8,2.45]){
  const points=[];for(let i=0;i<=128;i++){const a=i/128*Math.PI*2;points.push(new THREE.Vector3(Math.cos(a)*radius,0,Math.sin(a)*radius));}
  floor.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:0xc9d2bf,transparent:true,opacity:.45})));
}
const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=128;
const ctx=shadowCanvas.getContext('2d');const gradient=ctx.createRadialGradient(64,64,0,64,64,64);gradient.addColorStop(0,'rgba(65,82,49,.24)');gradient.addColorStop(.45,'rgba(65,82,49,.09)');gradient.addColorStop(1,'rgba(65,82,49,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
const shadow=new THREE.Mesh(new THREE.PlaneGeometry(3.6,2.8),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.006;floor.add(shadow);


let selected=0,choice='atlas',available=[0],loadingToken=0,anatomySide='male',language=getLanguage();
const partialModels=new Set(['atlas','body-overview','overview-skeleton','z-organs','upper-limb','lower-limb','hand']);
function refreshCoverageNote(){const note=$('modelCoverageNote');note.hidden=!partialModels.has(choice);note.textContent=(choice==='atlas'||choice==='body-overview')&&anatomySide==='male'?(language==='fr'?'Les structures gauches des os, muscles, nerfs, vaisseaux et tissus conjonctifs sont des reconstructions miroir approximatives du côté droit fourni. Certains modèles demeurent incomplets.':'Left-side bones, muscles, nerves, vessels, and connective tissues are approximate mirrored reconstructions of the supplied right side. Some models remain incomplete.'):t('model.incompleteNote');}
let rotating=!matchMedia('(prefers-reduced-motion: reduce)').matches,interacting=false;
const weights=systems.map(()=>0),retired=[];

const focus=createFocus({body,layers,camera,controls,canvas:renderer.domElement,host,getLayer:()=>selected,captureFlashcardView:()=>{
 try{
  renderer.render(scene,camera);
  const source=renderer.domElement,preview=document.createElement('canvas');
  const scale=Math.min(1,900/Math.max(source.width,source.height));
  preview.width=Math.max(1,Math.round(source.width*scale));preview.height=Math.max(1,Math.round(source.height*scale));
  preview.getContext('2d').drawImage(source,0,0,preview.width,preview.height);
  return preview;
 }catch{return null;}
}});
const annotations=createAnnotations({body,layers,camera,host,getLayer:()=>selected,getFocus:()=>focus.active,onSelect:id=>focus.selectPart(id)});
const materials=o=>o.material?(Array.isArray(o.material)?o.material:[o.material]):[];
function prepare(group){group.traverse(o=>materials(o).forEach(m=>{m.userData.baseOpacity??=m.opacity;m.transparent=true;}));}
function disposeMaterials(group){group.traverse(o=>materials(o).forEach(m=>m.dispose()));}
function setOpacity(group,weight,emphasize=false){group.visible=weight>.002; if(!group.visible)return;group.traverse(o=>materials(o).forEach(m=>{m.opacity=(o.userData.outerCovering&&focus.active?.id!==o.userData.part?0:1)*(m.userData.baseOpacity??1)*(emphasize&&focus.active&&o.userData.part===focus.active.id?1:weight*(emphasize?focus.opacity(o):1));m.depthWrite=m.opacity>.94;}));}
const buttons=systems.map((system,index)=>{
 const b=document.createElement('button');b.className='layer-option';b.dataset.layer=index;b.innerHTML=`<span class="layer-icon">${system.icon}</span><span><small>0${index+1}</small><strong>${system.title}</strong></span><span class="selected-dot"></span>`;
 b.addEventListener('click',()=>setLayer(index));document.querySelector('.layer-options').appendChild(b);return b;
});
modelLibrary.filter(m=>!m.hidden).forEach(m=>$('modelSelect').add(new Option(localizedModel(m),m.id)));
$('modelSelect').value='atlas';
function refreshLabels(){
 annotations.refresh();
}
function setLayer(index){
 if(!available.includes(index))return;
 const changed=selected!==index;selected=index;if(changed)focus.changeLayer();
 const system=systems[index];$('systemTitle').textContent=t(systemNameKeys[index]);$('systemDescription').textContent=t(systemDescriptionKeys[index]);$('systemIcon').textContent=system.icon;
 $('systemNumber').textContent=`0${index+1} / 08`;$('modelBadge').textContent=t('model.imported');
 let count=0;(index===7?layers.slice(0,7):[layers[index]]).forEach(g=>g.traverse(o=>{if(o.isMesh)count++;}));$('systemDetail').textContent=`${count.toLocaleString(language==='fr'?'fr-CA':'en-CA')} ${t('status.meshes')}`;
 buttons.forEach((b,i)=>{b.querySelector('strong').textContent=t(systemNameKeys[i]);b.disabled=!available.includes(i);b.classList.toggle('active',i===index);b.setAttribute('aria-pressed',String(i===index));b.title=b.disabled?t('system.notPresent'):'';});
 const position=available.indexOf(index);$('layerSlider').max=available.length-1;$('layerSlider').value=position;$('layerSlider').disabled=available.length===1;$('layerSlider').setAttribute('aria-valuetext',t(systemNameKeys[index]));$('layerSlider').style.background=`linear-gradient(to right,#bbce91 ${position/Math.max(1,available.length-1)*100}%,#48634c 0%)`;
 document.querySelector('.range-ticks').innerHTML=available.map(()=>'<i></i>').join('');
 host.dataset.layer=String(index);refreshLabels();
}
$('layerSlider').addEventListener('input',e=>setLayer(available[Number(e.target.value)]));
function frameView(){
 body.updateMatrixWorld(true);const box=new THREE.Box3(),inverse=body.matrixWorld.clone().invert();
 const indices=[0,1,2,3,4,5,6];
 for(const i of indices)layers[i].traverse(mesh=>{if(!mesh.isMesh)return;mesh.geometry.computeBoundingBox();box.union(mesh.geometry.boundingBox.clone().applyMatrix4(inverse.clone().multiply(mesh.matrixWorld)));});
 if(!box.isEmpty())focus.frame(box,{local:true});
}
async function chooseModel(id){
 const token=++loadingToken;$('loading').hidden=false;$('loading').style.display='flex';$('loading').textContent='Preparing model…';host.dataset.loading='true';
 try{
  const splitModel=id==='atlas'||id==='body-overview';
  const asset=await loadChoice(id,message=>{if(token===loadingToken)$('loading').textContent=language==='fr'?`Chargement…`:message;},splitModel?anatomySide:'male');if(token!==loadingToken)return;
  focus.clear(false);$('partSearch').value='';
  for(let i=0;i<layers.length;i++){
   const old=new THREE.Group();while(layers[i].children.length)old.add(layers[i].children[0]);if(old.children.length){body.add(old);retired.push({group:old,weight:weights[i]});}weights[i]=0;
  }
  while(reference.children.length){const old=reference.children[0];reference.remove(old);disposeMaterials(old);}
  const normalized=Array.from({length:7},(_,i)=>{const g=new THREE.Group();g.scale.setScalar(8/1.7051);if(splitModel&&anatomySide==='female')g.position.y=.795*(8/1.7051);layers[i].add(g);return g;});
  for(const record of asset.records){const mesh=instantiate(record);if(splitModel&&anatomySide==='female'&&record.meta.id.startsWith('female-bone--')){mesh.position.z=-mesh.position.z-.14;mesh.scale.z*=-1;}normalized[tissueIndex[record.meta.tissue]].add(mesh);}

  const ghost=normalized[0].clone(true);ghost.traverse(o=>{if(o.isMesh){o.material=new THREE.MeshBasicMaterial({color:0x718576,transparent:true,opacity:.055,depthWrite:false});o.material.userData.baseOpacity=1;}});reference.add(ghost);
  layers.forEach(prepare);available=[];layers.forEach((g,i)=>{let meshes=0;g.traverse(o=>{if(o.isMesh)meshes++;});if(meshes)available.push(i);});
  if(id==='atlas'||id==='body-overview')available.push(7);
  if(id==='body-overview')selected=7;
  choice=id;$('modelSelect').value=id;const model=modelLibrary.find(m=>m.id===id);$('modelScope').textContent=splitModel?anatomyScopeText():localizedModel(model,'region');
  refreshCoverageNote();
  $('anatomySidePicker').hidden=!splitModel;document.querySelector('.model-note').textContent=splitModel?anatomySideText():localizedModel(model,'subtitle');refreshAnatomySideButtons();
  focus.rebuild();setLayer(available.includes(selected)?selected:available[0]);focus.rebuild();frameView();
  host.dataset.model=id;host.dataset.meshes=String(asset.records.length);host.dataset.loading='false';host.dataset.error='';
  $('loading').hidden=true;$('loading').style.display='none';
 }catch(error){if(token!==loadingToken)return;console.error(error);host.dataset.error=error.message;host.dataset.loading='false';$('loading').replaceChildren(document.createTextNode('Unable to load this model. '));const retry=document.createElement('button');retry.textContent='Retry';retry.onclick=()=>chooseModel(id);$('loading').appendChild(retry);}
}
$('modelSelect').onchange=e=>chooseModel(e.target.value);
function anatomySideText(){return anatomySide==='female'?(language==='fr'?'Anatomie féminine':'Female anatomy'):(language==='fr'?'Anatomie masculine':'Male anatomy');}
function anatomyScopeText(){return anatomySide==='female'?(language==='fr'?'Structures féminines fournies : squelette, organes, vaisseaux, nerfs, cerveau et muscles disponibles.':'Supplied female structures: skeleton, organs, vessels, nerves, brain, and available muscles.'):(language==='fr'?'Anatomie masculine avec structures gauches reconstruites en miroir.':'Male anatomy with mirrored left-side structures.');}
function refreshAnatomySideButtons(){for(const button of document.querySelectorAll('[data-anatomy-side]')){const side=button.dataset.anatomySide;button.textContent=language==='fr'?(side==='female'?'Femme':'Homme'):(side==='female'?'Female':'Male');button.classList.toggle('active',side===anatomySide);button.setAttribute('aria-pressed',String(side===anatomySide));}}
document.querySelectorAll('[data-anatomy-side]').forEach(button=>button.addEventListener('click',()=>{const next=button.dataset.anatomySide;if(anatomySide===next)return;anatomySide=next;chooseModel(choice==='body-overview'?'body-overview':'atlas');}));
function rotationUI(){$('rotationButton').textContent=rotating?'Ⅱ':'▷';$('rotationButton').setAttribute('aria-label',t(rotating?'viewer.pause':'viewer.resume'));$('rotationStatus').textContent=t(rotating?'rotation.live':'rotation.paused');}
function refreshLanguage(){language=getLanguage();translateStatic();$('uiLanguage').value=language;for(const model of modelLibrary.filter(m=>!m.hidden)){const option=[...$('modelSelect').options].find(item=>item.value===model.id);if(option)option.textContent=localizedModel(model);}buttons.forEach((button,index)=>button.querySelector('strong').textContent=t(systemNameKeys[index]));if(choice){const model=modelLibrary.find(m=>m.id===choice);$('modelScope').textContent=(choice==='atlas'||choice==='body-overview')?anatomyScopeText():localizedModel(model,'region');document.querySelector('.model-note').textContent=(choice==='atlas'||choice==='body-overview')?anatomySideText():localizedModel(model,'subtitle');}refreshCoverageNote();refreshAnatomySideButtons();setLayer(selected);rotationUI();}
window.addEventListener('forma:languagechange',refreshLanguage);$('uiLanguage').addEventListener('change',event=>setLanguage(event.target.value));
refreshLanguage();
$('rotationButton').onclick=()=>{rotating=!rotating;rotationUI();};
controls.addEventListener('start',()=>interacting=true);controls.addEventListener('end',()=>interacting=false);
function zoom(factor){focus.cancelMotion();const offset=camera.position.clone().sub(controls.target);offset.setLength(THREE.MathUtils.clamp(offset.length()*factor,.08,controls.maxDistance));camera.position.copy(controls.target).add(offset);controls.update();}
$('zoomIn').onclick=()=>zoom(.85);$('zoomOut').onclick=()=>zoom(1.18);$('resetView').onclick=()=>{focus.clear(false);frameView();};
$('aboutButton').onclick=()=>$('aboutDialog').showModal();for(const id of ['closeDialog','exploreButton'])$(id).onclick=()=>$('aboutDialog').close();
createDisplay({resize});
function resize(){
 const w=host.clientWidth,h=host.clientHeight;
 if(!w||!h)return;
 renderer.setPixelRatio(1);
 const limit=renderer.getContext().getParameter(renderer.getContext().MAX_RENDERBUFFER_SIZE);
 const nativeScale=Math.min(window.devicePixelRatio||1,2);
 const maxSide=Math.min(3840,limit);
 const targetScale=Math.min(limit/Math.max(w,h,1),Math.max(nativeScale,Math.min(3,maxSide/Math.max(w,h,1))));
 const size={width:Math.max(1,Math.round(w*targetScale)),height:Math.max(1,Math.round(h*targetScale))};
 const {width,height}=size;
 renderer.setSize(width,height,false);
 renderer.domElement.style.width=`${w}px`;
 renderer.domElement.style.height=`${h}px`;
 renderer.setClearColor(0xf4f5ef,0);
 floor.visible=true;
 const changed=Math.abs(camera.aspect-w/h)>.0001;
 camera.aspect=w/h;camera.updateProjectionMatrix();
 host.dataset.renderWidth=String(renderer.domElement.width);host.dataset.renderHeight=String(renderer.domElement.height);
 host.dataset.viewportAspect=String(camera.aspect);
 if(changed)focus.refit();
}
new ResizeObserver(resize).observe(host);resize();camera.position.set(0,.3,16);controls.target.set(0,.1,0);controls.minDistance=.08;controls.update();rotationUI();
let previous=performance.now();
function animate(now){
 const dt=Math.min((now-previous)/1000,.05);previous=now;
 if(rotating&&!interacting&&!document.hidden)body.rotation.y+=dt*.13;
 for(let i=0;i<layers.length;i++){weights[i]=THREE.MathUtils.damp(weights[i],selected===7?([.20,.30,1,.95,.10,1,1][i]||0):(i===selected?1:0),7,dt);setOpacity(layers[i],weights[i],true);}
 for(let i=retired.length-1;i>=0;i--){const r=retired[i];r.weight=THREE.MathUtils.damp(r.weight,0,9,dt);setOpacity(r.group,r.weight);if(r.weight<.002){body.remove(r.group);disposeMaterials(r.group);retired.splice(i,1);}}
 setOpacity(reference,$('shellToggle').checked&&selected!==0&&selected!==7?(focus.active?.012:.055):0);
 controls.update();body.updateMatrixWorld(true);focus.update(dt);
 annotations.update();
 $('angle').textContent=String(Math.floor((body.rotation.y*180/Math.PI%360+360)%360)).padStart(3,'0')+'°';host.dataset.angle=body.rotation.y.toFixed(4);host.dataset.drawCalls=String(renderer.info.render.calls);host.dataset.visibleTissues=layers.slice(0,7).map((g,i)=>g.visible?i:null).filter(i=>i!==null).join(',');
 renderer.render(scene,camera);requestAnimationFrame(animate);
}
let bankFocusToken=0;
createKnowledge({showPart:async(model,layer,id)=>{
 const token=++bankFocusToken,isFemale=model.startsWith('female-'),isMaleMirror=model==='male-mirror',target=isFemale||isMaleMirror?'atlas':model;
 const sideChanged=(isFemale&&anatomySide!=='female')||(isMaleMirror&&anatomySide!=='male');
 if(sideChanged)anatomySide=isFemale?'female':'male';
 if(sideChanged||choice!==target)await chooseModel(target);
 if(token!==bankFocusToken)return;
 if(host.dataset.error)throw Error(host.dataset.error);
 if(!available.includes(layer))throw Error('Structure layer is unavailable in the selected model');
 setLayer(layer);if(!focus.selectPart(id))throw Error('Structure is unavailable in the selected model');
}});
$('quizTeaserButton').addEventListener('click',()=>$('quizButton').click());
requestAnimationFrame(animate);chooseModel('atlas');createOnboarding();

