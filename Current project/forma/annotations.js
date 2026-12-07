import * as THREE from 'forma/vendor/three.module.js';
import {parts} from 'forma/parts.js';
import {placeTag} from 'forma/viewport.js';
import {getLanguage,translatePartName} from 'forma/i18n.js';

export function createAnnotations({body,layers,camera,host,getLayer,getFocus,onSelect}){
 const container=document.getElementById('labels');
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.classList.add('annotation-leaders');svg.setAttribute('aria-hidden','true');container.append(svg);
 let candidates=[],tags=[],focusedId='';
 const vector=new THREE.Vector3();
 function addTag(candidate,focused=false){
  const label=document.createElement('button');label.className='annotation'+(focused?' annotation-selected':'');label.textContent=translatePartName(parts[candidate.id].name);
  label.setAttribute('aria-label',(focused?(getLanguage()==='fr'?'Partie sélectionnée : ':'Selected part: '):(getLanguage()==='fr'?'Zoomer sur ':'Zoom to '))+translatePartName(parts[candidate.id].name));
  label.onclick=()=>onSelect(candidate.id);
  const leader=document.createElementNS(svg.namespaceURI,'line');
  const dot=document.createElementNS(svg.namespaceURI,'circle');dot.setAttribute('r',focused?'5':'3');
  leader.classList.toggle('selected-leader',focused);dot.classList.toggle('selected-leader',focused);
  svg.append(leader,dot);container.append(label);return {...candidate,label,leader,dot,focused};
 }
 function resetTags(){tags.forEach(t=>{t.label.remove();t.leader.remove();t.dot.remove();});tags=[];}
 function refresh(){
  resetTags();focusedId='';body.updateMatrixWorld(true);
  const inverse=body.matrixWorld.clone().invert(),byId=new Map();
  (getLayer()===7?layers.slice(0,7):[layers[getLayer()]]).forEach(group=>group.traverse(mesh=>{
   const id=mesh.userData.part;if(!mesh.isMesh||!parts[id])return;
   mesh.geometry.computeBoundingBox();const box=mesh.geometry.boundingBox.clone().applyMatrix4(inverse.clone().multiply(mesh.matrixWorld));
   if(byId.has(id))byId.get(id).box.union(box);else byId.set(id,{id,box,layer:layers.indexOf(group)});
  }));
  candidates=[...byId.values()].map(c=>({...c,center:c.box.getCenter(new THREE.Vector3()),size:c.box.getSize(new THREE.Vector3()).length()})).sort((a,b)=>b.size-a.size);
  // Keep the overview diverse rather than labeling only the largest outer bones.
  const shortlist=[],usedLayers=new Set();
  if(getLayer()===7)for(const c of candidates)if(!usedLayers.has(c.layer)){usedLayers.add(c.layer);shortlist.push(c);}
  for(const c of candidates){if(shortlist.length>=7)break;if(shortlist.some(a=>a.id===c.id||a.center.distanceTo(c.center)<.22))continue;shortlist.push(c);}
  tags=shortlist.map(c=>addTag(c));
 }
 function update(){
  if(document.body.classList.contains('quiz-mode')){container.style.visibility='hidden';host.dataset.visibleTags='0';return;}container.style.visibility='';
  const active=getFocus(),display=document.body.classList.contains('display-mode');
  if((active?.id||'')!==focusedId){refresh();focusedId=active?.id||'';if(active)tags.unshift(addTag({id:active.id,center:active.center.clone()},true));}
  const width=host.clientWidth,height=host.clientHeight,enabled=document.getElementById('labelsToggle').checked;
  const occupied=[];let visible=0;
  for(const [index,t] of tags.entries()){
   if(t.focused&&active)t.center.copy(active.center);
   vector.copy(t.center);body.localToWorld(vector).project(camera);
   const show=enabled&&(!active||t.focused)&&index<(display?6:3)&&vector.z>-1&&vector.z<1&&Math.abs(vector.x)<1&&Math.abs(vector.y)<1;
   t.label.style.visibility=show?'visible':'hidden';t.label.tabIndex=show?0:-1;t.leader.style.visibility=t.dot.style.visibility=show?'visible':'hidden';
   if(!show)continue;
   const mirrored=display&&host.classList.contains('mirror-output');
   const anchor={x:((mirrored?-vector.x:vector.x)*.5+.5)*width,y:(-vector.y*.5+.5)*height};
   const rect=placeTag(anchor,t.label.offsetWidth,t.label.offsetHeight,{width,height},occupied,index%2?-1:1);
   // Favor a readable subset over overlapping names on a smaller screen.
   if(rect.overlap&&!t.focused){t.label.style.visibility=t.leader.style.visibility=t.dot.style.visibility='hidden';t.label.tabIndex=-1;continue;}
   occupied.push(rect);visible++;
   t.label.style.left=rect.x+'px';t.label.style.top=rect.y+'px';
   const endX=Math.max(rect.x,Math.min(anchor.x,rect.x+rect.width)),endY=Math.max(rect.y,Math.min(anchor.y,rect.y+rect.height));
   for(const [key,value] of Object.entries({x1:anchor.x,y1:anchor.y,x2:endX,y2:endY}))t.leader.setAttribute(key,value);
   t.dot.setAttribute('cx',anchor.x);t.dot.setAttribute('cy',anchor.y);
  }
  host.dataset.visibleTags=String(visible);host.dataset.selectedTag=active&&enabled?parts[active.id].name:'';
 }
 return {refresh,update};
}
