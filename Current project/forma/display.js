import {t} from 'forma/i18n.js';

export function createDisplay({renderer,host,resize,reframe,onLayer,onRotation}){
 const button=document.getElementById('displayButton');
 const tray=document.getElementById('displayControls');
 const status=document.getElementById('displayStatus');
 const headerFullscreen=document.getElementById('headerFullscreen');
 let enabled=false,timer;
 function reveal(){
  if(!enabled)return;
  tray.classList.add('visible');clearTimeout(timer);
  timer=setTimeout(()=>tray.classList.remove('visible'),3500);
 }
 function toggle(){
  enabled=!enabled;document.body.classList.toggle('display-mode',enabled);
  tray.hidden=!enabled;
  button.setAttribute('aria-pressed',String(enabled));
  button.textContent=enabled?'Exit UHD':'UHD display';
  resize();reframe();if(enabled)reveal();
 }
 button.addEventListener('click',toggle);
 document.getElementById('exitDisplay').addEventListener('click',async()=>{
  if(document.fullscreenElement)await document.exitFullscreen();
  if(enabled)toggle();
 });
 async function fullscreen(){
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else await document.documentElement.requestFullscreen();
  }catch(error){status.textContent=t('display.status');}
 }
 document.getElementById('fullscreenDisplay').addEventListener('click',fullscreen);
 headerFullscreen.addEventListener('click',fullscreen);
 function updateFullscreenLabel(){
  const active=Boolean(document.fullscreenElement);
  const label=t(active?'display.leaveFullscreen':'display.enterFullscreen');
  headerFullscreen.setAttribute('aria-pressed',String(active));
  headerFullscreen.setAttribute('aria-label',label);
  headerFullscreen.title=label;
 }
 document.addEventListener('fullscreenchange',()=>{updateFullscreenLabel();resize();});
 window.addEventListener('forma:languagechange',updateFullscreenLabel);
 updateFullscreenLabel();
 document.getElementById('displayLabels').addEventListener('change',event=>{document.getElementById('labelsToggle').checked=event.target.checked;});
 document.getElementById('labelsToggle').addEventListener('change',event=>{document.getElementById('displayLabels').checked=event.target.checked;});
 document.getElementById('mirrorDisplay').addEventListener('change',event=>host.classList.toggle('mirror-output',event.target.checked));
 document.addEventListener('pointermove',reveal);
 tray.addEventListener('focusin',()=>{clearTimeout(timer);tray.classList.add('visible');});
 tray.addEventListener('focusout',reveal);
 document.addEventListener('keydown',event=>{
  if(document.querySelector('dialog[open]'))return;
  if(/INPUT|SELECT|TEXTAREA/.test(event.target.tagName))return;
  if(event.key.toLowerCase()==='d'){event.preventDefault();toggle();}
  if(!enabled)return;
  if(event.key.toLowerCase()==='h'){reveal();}
  if(event.key.toLowerCase()==='f'){event.preventDefault();fullscreen();}
  if(event.key.toLowerCase()==='r'){event.preventDefault();reframe();}
  if(event.code==='Space'){event.preventDefault();onRotation();}
  if(/^[1-8]$/.test(event.key)){event.preventDefault();onLayer(Number(event.key)-1);}
 });
 return {get enabled(){return enabled;},status(width,height){status.textContent=`${width} × ${height} render · ${height>width?'portrait':'landscape'} · fit to screen`;}};
}
