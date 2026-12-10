import {t} from 'forma/i18n.js';

// Full screen remains available in the main atlas view.
export function createDisplay({resize}){
 const button=document.getElementById('headerFullscreen');
 async function toggle(){
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else await document.documentElement.requestFullscreen();
  }catch(error){console.warn('Full screen is unavailable:',error);}
 }
 function update(){
  const active=Boolean(document.fullscreenElement);
  const label=t(active?'display.leaveFullscreen':'display.enterFullscreen');
  button.setAttribute('aria-pressed',String(active));
  button.setAttribute('aria-label',label);
  button.title=label;
  resize();
 }
 button.addEventListener('click',toggle);
 document.addEventListener('fullscreenchange',update);
 window.addEventListener('forma:languagechange',update);
 update();
}
