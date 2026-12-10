import {getLanguage} from 'forma/i18n.js';

export function createPanels(){
 const names={
  library:['Model library','Collection de modèles'],
  exploring:['Exploring','Exploration'],
  study:['Study mode','Mode étude'],
  header:['Top bar','Barre supérieure']
 };
 const header=document.querySelector('.header');
 const headerButton=document.getElementById('toggleHeader');
 const buttons=[...document.querySelectorAll('[data-collapse]')];
 function label(button,collapsed){
  const name=names[button.dataset.collapse][getLanguage()==='fr'?1:0];
  button.textContent=collapsed?`+ ${name}`:'−';
  button.setAttribute('aria-expanded',String(!collapsed));
  button.setAttribute('aria-label',`${collapsed?(getLanguage()==='fr'?'Afficher':'Show'):(getLanguage()==='fr'?'Masquer':'Hide')} ${name}`);
 }
 function headerLabel(){
  const collapsed=document.body.classList.contains('header-collapsed');
  headerButton.textContent=collapsed?(getLanguage()==='fr'?'↓ Afficher la barre':'↓ Show top bar'):'↑';
  headerButton.setAttribute('aria-expanded',String(!collapsed));
  headerButton.setAttribute('aria-label',collapsed?(getLanguage()==='fr'?'Afficher la barre supérieure':'Show top bar'):(getLanguage()==='fr'?'Masquer la barre supérieure':'Hide top bar'));
 }
 function setHeaderCollapsed(collapsed){
  document.body.classList.toggle('header-collapsed',collapsed);
  header.inert=collapsed;
  headerLabel();
 }
 headerButton.addEventListener('click',()=>setHeaderCollapsed(!document.body.classList.contains('header-collapsed')));
 buttons.forEach(button=>{
  const panel=button.closest('.collapsible-panel');
  button.addEventListener('click',()=>{panel.classList.toggle('is-collapsed');label(button,panel.classList.contains('is-collapsed'));});
  label(button,false);
 });
 window.formaOpenPanelFor=target=>{
  if(!target)return;
  if(header.contains(target))setHeaderCollapsed(false);
  const panel=target.closest('.collapsible-panel');
  if(panel?.classList.contains('is-collapsed')){
   panel.classList.remove('is-collapsed');
   label(panel.querySelector('[data-collapse]'),false);
  }
 };
 window.addEventListener('forma:languagechange',()=>{headerLabel();buttons.forEach(button=>label(button,button.closest('.collapsible-panel').classList.contains('is-collapsed')));});
 headerLabel();
}
