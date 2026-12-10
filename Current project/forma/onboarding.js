import {t} from 'forma/i18n.js';

export function createOnboarding(){
  const $=id=>document.getElementById(id);
  const launch=$('welcomeDialog'),tour=$('atlasTour'),spotlight=$('tourSpotlight');
  const steps=[
    {target:'#uiLanguage',title:'guide.language.title',body:'guide.language.body'},
    {target:'#headerFullscreen',title:'guide.fullscreen.title',body:'guide.fullscreen.body'},
    {target:'#modelSelect',title:'guide.models.title',body:'guide.models.body'},
    {target:'#anatomySidePicker',title:'guide.anatomy.title',body:'guide.anatomy.body'},
    {target:'.layer-options',title:'guide.layers.title',body:'guide.layers.body'},
    {target:'.system-card',title:'guide.exploring.title',body:'guide.exploring.body'},
    {target:'.system-card .card-settings',title:'guide.exploringOptions.title',body:'guide.exploringOptions.body'},
    {target:'.system-card .part-picker',title:'guide.exploringFind.title',body:'guide.exploringFind.body'},
    {target:'#canvasHost',title:'guide.viewer.title',body:'guide.viewer.body'},
    {target:'#focusDetails',fallback:'.viewer',title:'guide.focus.title',body:'guide.focus.body'},
    {target:'.viewer-tools',title:'guide.controls.title',body:'guide.controls.body'},
    {target:'#knowledgeButton',title:'guide.bank.title',body:'guide.bank.body'},
    {target:'#knowledgeButton',title:'guide.library.title',body:'guide.library.body'},
    {target:'.quiz-teaser',title:'guide.study.title',body:'guide.study.body'},
    {target:'#quizButton',title:'guide.quiz.title',body:'guide.quiz.body'},
    {target:'#displayButton',title:'guide.display.title',body:'guide.display.body'},
    {target:'#displayButton',title:'guide.displayControls.title',body:'guide.displayControls.body'},
    {target:'#aboutButton',title:'guide.about.title',body:'guide.about.body'}
  ];
  let index=-1,resizeObserver=null;
  function place(){
    if(index<0)return;
    let anchor=document.querySelector(steps[index].target);
    if(!anchor||anchor.hidden||getComputedStyle(anchor).display==='none')anchor=document.querySelector(steps[index].fallback||'#modelSelect');
    const rect=anchor.getBoundingClientRect(),pad=7;
    spotlight.style.left=`${Math.max(4,rect.left-pad)}px`;
    spotlight.style.top=`${Math.max(4,rect.top-pad)}px`;
    spotlight.style.width=`${Math.min(innerWidth-8,rect.width+pad*2)}px`;
    spotlight.style.height=`${Math.min(innerHeight-8,rect.height+pad*2)}px`;
    const cardWidth=tour.getBoundingClientRect().width,cardHeight=tour.offsetHeight;
    let left=rect.right+20,top=rect.top;
    if(left+cardWidth>innerWidth-12){left=Math.max(12,rect.left-cardWidth-20);}
    if(left<12||Math.abs(left-rect.left)<cardWidth/2){left=Math.max(12,Math.min(innerWidth-cardWidth-12,rect.left));top=rect.bottom+20;}
    if(top+cardHeight>innerHeight-12)top=Math.max(12,rect.top-cardHeight-20);
    tour.style.left=`${left}px`;tour.style.top=`${top}px`;
  }
  function render(){
    const step=steps[index];
    $('tourStep').textContent=t('guide.progress').replace('{current}',index+1).replace('{total}',steps.length);
    $('tourTitle').textContent=t(step.title);
    $('tourDescription').textContent=t(step.body);
    $('tourBack').hidden=index===0;
    $('tourNext').textContent=t(index===steps.length-1?'guide.finish':'guide.next');
    const target=document.querySelector(step.target);
    if(target&&!target.hidden)target.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});
    requestAnimationFrame(place);
  }
  function end(){index=-1;tour.hidden=true;spotlight.hidden=true;resizeObserver?.disconnect();resizeObserver=null;}
  function start(){
    if(launch.open)launch.close();
    index=0;tour.hidden=false;spotlight.hidden=false;
    resizeObserver=new ResizeObserver(place);resizeObserver.observe(tour);
    render();
  }
  $('welcomeGuided').addEventListener('click',start);
  $('welcomeFree').addEventListener('click',()=>launch.close());
  $('guideReplay').addEventListener('click',start);
  $('tourClose').addEventListener('click',end);
  $('tourBack').addEventListener('click',()=>{if(index>0){index--;render();}});
  $('tourNext').addEventListener('click',()=>{if(index===steps.length-1)end();else{index++;render();}});
  window.addEventListener('resize',place);
  window.addEventListener('scroll',place,true);
  window.addEventListener('forma:languagechange',()=>{if(index>=0)render();});
  launch.addEventListener('cancel',event=>event.preventDefault());
  launch.showModal();
  return {start,end};
}
