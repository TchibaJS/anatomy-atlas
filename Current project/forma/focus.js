import * as THREE from 'forma/vendor/three.module.js';
import {parts} from 'forma/parts.js';
import {rotatingFitDistance} from 'forma/viewport.js';
import {getLanguage,t,translatePartName} from 'forma/i18n.js';
import {downloadFlashcardPdf} from 'forma/flashcard.js';

export function createFocus({body,layers,camera,controls,canvas,host,getLayer,captureFlashcardView}){
  const $=id=>document.getElementById(id);
  const viewer=document.querySelector('.viewer');
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const raycaster=new THREE.Raycaster();
  const pointer=new THREE.Vector2();
  const records=layers.map(()=>[]);
  function rebuild(){
  records.forEach(r=>r.length=0);
  body.updateMatrixWorld(true);
  const inverse=body.matrixWorld.clone().invert();
  layers.forEach((layer,index)=>layer.traverse(mesh=>{
    if(!mesh.isMesh||!parts[mesh.userData.part])return;
    mesh.geometry.computeBoundingBox();
    const matrix=inverse.clone().multiply(mesh.matrixWorld);
    const box=mesh.geometry.boundingBox.clone().applyMatrix4(matrix);
    records[index].push({mesh,id:mesh.userData.part,box,center:box.getCenter(new THREE.Vector3())});
  }));
  populate();
  }
  let active=null,motion=null,overview=null,frameAnchor=null,frameSize=null;
  let selectedMeshes=new Set();
  let quizMode=false,quizPending=null,quizCorrect=0,quizAnswered=0,quizRevealed=false,quizLastCorrect=false;
  const sideParts=new Set(['shoulders','upperArms','forearms','hands','hips','thighs','knees','calves','feet']);
  function currentRecords(){return getLayer()===7?records.slice(0,7).flat():records[getLayer()];}
  function available(){return [...new Set(currentRecords().map(r=>r.id))].sort((a,b)=>parts[a].name.localeCompare(parts[b].name));}
  function populate(){
    for(const select of [$('partSelect'),$('focusPartSelect')]){
      select.replaceChildren(new Option('Choose a part…',''));
      for(const id of available())if(select.id==='focusPartSelect'||parts[id].name.toLowerCase().includes(($('partSearch')?.value||'').toLowerCase()))select.add(new Option(parts[id].name,id));
    }
  }
  function moveTo(target,offset,follow=false){
    motion={startTarget:controls.target.clone(),startOffset:camera.position.clone().sub(controls.target),target:target.clone(),offset:offset.clone(),follow,elapsed:0};
    host.dataset.focusMotionEnd='moving';
  }
  function fittedOffset(size){
    camera.updateMatrixWorld(true);
    const axes={right:new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion),up:new THREE.Vector3(0,1,0).applyQuaternion(camera.quaternion),back:new THREE.Vector3(0,0,1).applyQuaternion(camera.quaternion)};
    const distance=rotatingFitDistance(size,axes,camera.aspect,camera.fov);
    controls.maxDistance=Math.max(24,distance*2);
    camera.near=Math.min(.05,distance/100);camera.far=Math.max(100,distance*4);camera.updateProjectionMatrix();
    return axes.back.multiplyScalar(distance);
  }
  function refit(){
    body.updateMatrixWorld(true);
    if(active){const offset=fittedOffset(active.size);host.dataset.focusDistance=offset.length().toFixed(3);moveTo(body.localToWorld(active.center.clone()),offset,true);}
    else if(frameAnchor&&frameSize)moveTo(body.localToWorld(frameAnchor.clone()),fittedOffset(frameSize));
  }
  function selectPart(id,hitMesh=null,quizSelection=false){
    if(quizMode&&!quizSelection){beginQuiz(id,hitMesh);return;}
    if(!available().includes(id))return false;
    if(!overview)overview=motion&&!motion.follow
      ?{target:motion.target.clone(),offset:motion.offset.clone()}
      :{target:controls.target.clone(),offset:camera.position.clone().sub(controls.target)};
    const hit=currentRecords().find(r=>r.mesh===hitMesh);
    const side=hit&&sideParts.has(id)?Math.sign(hit.center.x):0;
    const matches=currentRecords().filter(r=>r.id===id&&(!side||Math.sign(r.center.x)===side));
    const box=new THREE.Box3();matches.forEach(record=>box.union(record.box));
    const center=box.getCenter(new THREE.Vector3());
    const size=box.getSize(new THREE.Vector3());
    host.dataset.focusBounds=size.toArray().map(value=>value.toFixed(3)).join(',');
    active={id,center,size,side};selectedMeshes=new Set(matches.map(r=>r.mesh));
    const info=parts[id];
    if(!quizSelection)document.dispatchEvent(new CustomEvent('forma:part-selected',{detail:id}));
    const mirrored=Boolean(info.originalName&&id.startsWith('male-mirror--')),french=getLanguage()==='fr';
    $('partTitle').textContent=(side?(side>0?(french?'Gauche ':'Left '):(french?'Droit ':'Right ')):'')+translatePartName(info.name);
    $('partLocation').textContent=mirrored&&french?'Côté gauche reconstruit à partir du modèle masculin fourni': [info.location,info.tissue,info.modelLabel].filter(Boolean).join(' · ');
    $('focusBadge').textContent=mirrored&&french?'Reconstruction miroir (approximation)':info.qualityLabel||'Illustrative preview';
    $('partDescription').textContent=mirrored&&french?'Cette structure gauche est une reconstruction miroir de la structure droite fournie. Elle sert de repère visuel approximatif.':info.description;
    $('partConnection').textContent=mirrored&&french?'Comparez cette structure avec les os, muscles, nerfs ou vaisseaux voisins pour comprendre ses relations anatomiques.':info.connection;
    $('partSource').href=info.source;
    $('partSource').textContent=mirrored&&french?'Référence anatomique ↗':(info.sourceLabel||(info.source.includes('cancer.gov')?'NCI anatomy reference':'Cleveland Clinic reference'))+' ↗';
    $('focusDetails').hidden=quizSelection;viewer.classList.toggle('has-focus',!quizSelection);
    for(const select of [$('partSelect'),$('focusPartSelect')])select.value=id;
    $('focusAnnouncement').textContent=`${$('partTitle').textContent} selected. Zooming in. ${info.description}`;
    controls.minDistance=.08;
    refit();
    return true;
  }
  function quizAnswer(){
    const info=parts[quizPending];if(!info)return '';
    const name=translatePartName(info.name);
    const side=active?.side&&sideParts.has(quizPending)?(getLanguage()==='fr'?(active.side>0?'gauche':'droite'):(active.side>0?'left':'right')):'';
    return side?`${name} (${side})`:name;
  }
  function normalizedAnswer(value){return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').split(/\s+/).filter(word=>word&&!['left','right','gauche','droite'].includes(word)&&!/^[a-z]{2,}\d{4,}$/.test(word)).join(' ').trim();}
  function renderQuizFeedback(){
    const feedback=$('quizFeedback');feedback.replaceChildren();
    feedback.append(document.createTextNode(`${quizLastCorrect?t('quiz.correct'):t('quiz.incorrect')} `));
    const answer=document.createElement('span');answer.className='quiz-answer-correct';answer.textContent=quizAnswer();feedback.append(answer);
    if(!quizLastCorrect)feedback.append(document.createTextNode('.'));
  }
  function renderQuizMode(){
    const notice=$('quizModeNotice');notice.hidden=!quizMode;notice.style.setProperty('display',quizMode?'flex':'none','important');
    document.body.classList.toggle('quiz-mode',quizMode);
    if(quizMode){
      const heading=document.createElement('strong');heading.textContent=t('quiz.activeTitle');
      const details=document.createElement('span');details.textContent=`${t('quiz.instruction')} ${t('quiz.score').replace('{correct}',quizCorrect).replace('{total}',quizAnswered)}`;
      notice.replaceChildren(heading,details);
    }
    const button=$('quizButton');button.textContent=t(quizMode?'quiz.stop':'quiz.start');button.setAttribute('aria-pressed',String(quizMode));button.setAttribute('aria-label',t(quizMode?'quiz.stop':'quiz.start'));
    const teaser=$('quizTeaserButton');teaser.textContent=t(quizMode?'quiz.stop':'quiz.teaser.button');teaser.setAttribute('aria-pressed',String(quizMode));
  }
  function setQuizMode(enabled){
    quizMode=enabled;quizPending=null;quizRevealed=false;
    if($('quizDialog').open)$('quizDialog').close();
    if(active)clear(false);
    if(enabled){quizCorrect=0;quizAnswered=0;$('focusDetails').hidden=true;viewer.classList.remove('has-focus');}
    renderQuizMode();
  }
  function beginQuiz(id,hitMesh=null){
    if(!quizMode||!available().includes(id))return;
    quizPending=id;quizRevealed=false;quizLastCorrect=false;
    selectPart(id,hitMesh,true);
    $('quizForm').hidden=false;$('quizAnswer').disabled=false;$('quizAnswer').value='';$('quizFeedback').textContent='';$('quizFeedback').className='quiz-feedback';$('quizSubmit').hidden=false;$('quizNext').hidden=true;$('quizFlashcard').hidden=true;
    $('quizQuestion').textContent=t('quiz.question');$('quizDialog').showModal();$('quizAnswer').focus();
  }
  function finishQuizAnswer(event){
    event.preventDefault();if(!quizPending||quizRevealed)return;
    const info=parts[quizPending],answer=quizAnswer();
    const acceptable=[answer,info.name,info.originalName,translatePartName(info.name)].filter(Boolean).map(normalizedAnswer);
    quizLastCorrect=acceptable.includes(normalizedAnswer($('quizAnswer').value));quizAnswered++;if(quizLastCorrect)quizCorrect++;
    renderQuizFeedback();$('quizFeedback').classList.add(quizLastCorrect?'is-correct':'is-incorrect');$('quizAnswer').disabled=true;$('quizSubmit').hidden=true;$('quizNext').hidden=false;$('quizFlashcard').hidden=quizLastCorrect;quizRevealed=true;renderQuizMode();
  }
  function downloadFlashcard(){
    if(!quizPending||!quizRevealed||quizLastCorrect)return;
    downloadFlashcardPdf({answer:quizAnswer(),info:parts[quizPending],view:captureFlashcardView?.()});
  }
  function dismissQuizQuestion(){if($('quizDialog').open)$('quizDialog').close();quizPending=null;quizRevealed=false;if(active)clear(false);renderQuizMode();}
  $('quizForm').addEventListener('submit',finishQuizAnswer);
  $('quizNext').addEventListener('click',dismissQuizQuestion);$('quizDismiss').addEventListener('click',dismissQuizQuestion);
  $('quizFlashcard').addEventListener('click',downloadFlashcard);
  $('quizExit').addEventListener('click',()=>setQuizMode(false));
  $('quizDialog').addEventListener('cancel',event=>{event.preventDefault();dismissQuizQuestion();});
  $('quizButton').addEventListener('click',()=>setQuizMode(!quizMode));renderQuizMode();
  window.addEventListener('forma:languagechange',()=>{renderQuizMode();if(quizPending){$('quizQuestion').textContent=t('quiz.question');if(quizRevealed)renderQuizFeedback();}});
  function clear(animate=true){
    if(!active&&!overview){if(!animate){motion=null;controls.minDistance=.08;}return;}
    active=null;selectedMeshes.clear();viewer.classList.remove('has-focus');$('focusDetails').hidden=true;
    $('partSelect').value='';$('focusPartSelect').value='';
    $('focusAnnouncement').textContent='Full-body view restored.';
    if(overview&&animate)moveTo(overview.target,overview.offset);
    else {motion=null;controls.minDistance=.08;}
    overview=null;
  }
  $('fullBodyButton').addEventListener('click',()=>{clear();$('partSelect').focus({preventScroll:true});});
  for(const id of ['partSelect','focusPartSelect'])$(id).addEventListener('change',event=>{
    if(event.target.value){selectPart(event.target.value);$('focusPartSelect').focus({preventScroll:true});}
    else {clear();$('partSelect').focus({preventScroll:true});}
  });
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&active&&!$('aboutDialog').open&&!$('knowledgeDialog').open&&!$('quizDialog').open){clear();$('partSelect').focus({preventScroll:true});}});
  controls.addEventListener('start',()=>{motion=null;host.dataset.focusMotionEnd='manual';if(!active)controls.minDistance=.08;});
  function pick(event){
    const rect=canvas.getBoundingClientRect();
    pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);
    raycaster.setFromCamera(pointer,camera);
    const hits=raycaster.intersectObjects(currentRecords().filter(r=>!r.mesh.userData.outerCovering||selectedMeshes.has(r.mesh)).map(r=>r.mesh),false);
    return (active?hits.find(hit=>selectedMeshes.has(hit.object))||hits[0]:hits[0])?.object;
  }
  let down=null,moved=false;
  const pointers=new Set();
  canvas.addEventListener('pointerdown',event=>{
    pointers.add(event.pointerId);
    if(pointers.size===1){down={x:event.clientX,y:event.clientY,id:event.pointerId};moved=false;}
    else {down=null;moved=true;}
  });
  canvas.addEventListener('pointermove',event=>{
    if(down&&Math.hypot(event.clientX-down.x,event.clientY-down.y)>6)moved=true;
    if(!pointers.size&&event.pointerType==='mouse')canvas.style.cursor=pick(event)?'pointer':'grab';
  });
  canvas.addEventListener('pointerup',event=>{
    const isClick=down?.id===event.pointerId&&!moved&&pointers.size===1&&event.button===0;
    pointers.delete(event.pointerId);down=null;
    if(isClick){const hit=pick(event);if(hit)selectPart(hit.userData.part,hit);}
  });
  canvas.addEventListener('pointercancel',event=>{pointers.delete(event.pointerId);down=null;moved=true;});
  canvas.addEventListener('pointerleave',()=>{canvas.style.cursor='grab';});
  function update(dt){
    if(motion){
      motion.elapsed+=dt;
      const t=reducedMotion.matches?1:Math.min(motion.elapsed/.95,1);
      const eased=t*t*(3-2*t);
      const end=motion.follow&&active?body.localToWorld(active.center.clone()):frameAnchor?body.localToWorld(frameAnchor.clone()):motion.target;
      controls.target.lerpVectors(motion.startTarget,end,eased);
      camera.position.copy(motion.startOffset).lerp(motion.offset,eased).add(controls.target);
      controls.update();
      if(t===1){motion=null;host.dataset.focusMotionEnd='completed';if(!active)controls.minDistance=.08;}
    }else if(active||frameAnchor){
      const target=body.localToWorld((active?.center||frameAnchor).clone());
      camera.position.add(target.clone().sub(controls.target));controls.target.copy(target);controls.update();
    }
    host.dataset.focusedPart=active?.id||'';
    host.dataset.cameraDistance=camera.position.distanceTo(controls.target).toFixed(3);
    host.dataset.focusMoving=String(Boolean(motion));
    host.dataset.minDistance=String(controls.minDistance);
  }
  $('partSearch')?.addEventListener('input',populate);
  rebuild();
  return {
    rebuild,
    frame(box,{local=false}={}){clear(false);const center=box.getCenter(new THREE.Vector3());frameAnchor=local?center:body.worldToLocal(center.clone());frameSize=box.getSize(new THREE.Vector3());refit();},
    selectPart,clear,update,refit,
    changeLayer(){clear();$('partSearch').value='';populate();},
    cancelMotion(){motion=null;if(!active)controls.minDistance=.08;},
    get active(){return active;},
    // Selected geometry remains opaque; its surroundings become a faint context.
    opacity(object){return !active||selectedMeshes.has(object)||(object.isLineSegments&&object.parent.children.some(child=>selectedMeshes.has(child)))?1:.12;}
  };
}
