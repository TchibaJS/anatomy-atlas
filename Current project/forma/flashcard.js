import {getLanguage,t,translateRegion} from 'forma/i18n.js';
import {imagePagesPdf} from 'forma/pdf.js';

const WIDTH=1200,HEIGHT=1800;
const frenchFacts={
  'Bone / dental structure':['Cette structure osseuse contribue au soutien, à la protection ou au mouvement.','Les os s’articulent avec les os voisins et offrent des points d’attache aux muscles et aux tissus conjonctifs.'],
  'Skeletal muscle':['Le muscle squelettique se contracte pour produire le mouvement et stabiliser le corps.','Les muscles agissent sur le squelette par leurs attaches et reçoivent des commandes des nerfs.'],
  'Peripheral nerve':['Les nerfs transmettent des signaux entre le système nerveux central et le corps.','Les voies sensitives et motrices relient cette structure aux autres tissus.'],
  'Artery':['Les artères transportent le sang depuis le cœur vers les tissus.','Les artères se ramifient en vaisseaux plus petits qui irriguent les tissus.'],
  'Vein':['Les veines ramènent le sang des tissus vers le cœur.','Les veines recueillent le sang des tissus et le dirigent vers le cœur.'],
  'Connective tissue':['Les tissus conjonctifs relient, soutiennent ou protègent les structures voisines.','Les ligaments, les tendons et le cartilage soutiennent les relations entre les structures.'],
  'Brain structure':['Cette région fait partie de l’encéphale et participe au traitement de l’information.','Les régions cérébrales communiquent par des réseaux de cellules nerveuses.'],
  'Organ / visceral structure':['Cette structure fait partie de l’atlas d’organes fourni.','Les organes fonctionnent avec les structures voisines au sein de leur système.']
};

function wrapped(ctx,value,x,y,maxWidth,lineHeight,maxLines=99){
  const words=String(value||'').split(/\s+/).filter(Boolean),lines=[];
  let line='';
  for(const word of words){
    const next=line?`${line} ${word}`:word;
    if(line&&ctx.measureText(next).width>maxWidth){lines.push(line);line=word;}else line=next;
  }
  if(line)lines.push(line);
  const shown=lines.slice(0,maxLines);
  if(lines.length>maxLines&&shown.length)shown[shown.length-1]+='…';
  for(const text of shown){ctx.fillText(text,x,y,maxWidth);y+=lineHeight;}
  return y;
}
function base(){
  const canvas=document.createElement('canvas');canvas.width=WIDTH;canvas.height=HEIGHT;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,WIDTH,HEIGHT);
  ctx.fillStyle='#9c001c';ctx.fillRect(0,0,WIDTH,24);
  ctx.fillStyle='#9c001c';ctx.font='bold 37px Arial';ctx.fillText('INNOVA',90,115);
  ctx.fillStyle='#607466';ctx.font='25px Arial';ctx.fillText('ANATOMY ATLAS',90,158);
  ctx.strokeStyle='#d9e2d8';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(90,176);ctx.lineTo(WIDTH-90,176);ctx.stroke();
  ctx.fillStyle='#9c001c';ctx.font='bold 40px Arial';ctx.fillText(t('quiz.flashcard.title').toUpperCase(),90,255);
  ctx.strokeStyle='#d9e2d8';ctx.beginPath();ctx.moveTo(90,1660);ctx.lineTo(WIDTH-90,1660);ctx.stroke();
  ctx.fillStyle='#6c7e70';ctx.font='25px Arial';ctx.fillText('INNOVA · uOttawa',90,1720);
  return {canvas,ctx};
}
function front(view,location){
  const {canvas,ctx}=base();
  ctx.fillStyle='#263e30';ctx.font='54px Georgia';
  wrapped(ctx,t('quiz.flashcard.question'),90,355,WIDTH-180,67,3);
  const box={x:90,y:515,w:WIDTH-180,h:910};
  ctx.fillStyle='#f5f6f2';ctx.fillRect(box.x,box.y,box.w,box.h);
  ctx.strokeStyle='#dce4d9';ctx.lineWidth=2;ctx.strokeRect(box.x,box.y,box.w,box.h);
  if(view?.width&&view?.height){
    const scale=Math.min(box.w/view.width,box.h/view.height);
    const width=view.width*scale,height=view.height*scale;
    ctx.drawImage(view,box.x+(box.w-width)/2,box.y+(box.h-height)/2,width,height);
  }else{
    ctx.fillStyle='#758477';ctx.font='30px Arial';
    ctx.fillText(t('quiz.flashcard.visualUnavailable'),box.x+40,box.y+box.h/2,box.w-80);
  }
  if(location){ctx.fillStyle='#687b6c';ctx.font='29px Arial';wrapped(ctx,`${t('quiz.flashcard.location')}: ${location}`,90,1495,WIDTH-180,39,2);}
  ctx.fillStyle='#9c001c';ctx.font='bold 30px Arial';ctx.fillText(t('quiz.flashcard.turn'),90,1610,WIDTH-180);
  return canvas;
}
function back(answer,info,location){
  const {canvas,ctx}=base();
  ctx.fillStyle='#687b6c';ctx.font='bold 29px Arial';ctx.fillText(t('quiz.flashcard.correct').toUpperCase(),90,340);
  ctx.fillStyle='#247a42';ctx.font='58px Georgia';
  let y=wrapped(ctx,answer,90,425,WIDTH-180,73,5)+30;
  ctx.strokeStyle='#dce4d9';ctx.beginPath();ctx.moveTo(90,y);ctx.lineTo(WIDTH-90,y);ctx.stroke();y+=65;
  const facts=getLanguage()==='fr'?(frenchFacts[info.tissue]||[info.description,info.connection]):[info.description,info.connection];
  const sections=[
    [t('quiz.flashcard.location'),location],
    [t('quiz.flashcard.function'),facts[0]],
    [t('quiz.flashcard.connections'),facts[1]]
  ];
  for(const [label,value] of sections){
    if(!value||y>1500)continue;
    ctx.fillStyle='#9c001c';ctx.font='bold 27px Arial';ctx.fillText(label.toUpperCase(),90,y,WIDTH-180);y+=55;
    ctx.fillStyle='#263e30';ctx.font='30px Arial';y=wrapped(ctx,value,90,y,WIDTH-180,43,5)+45;
  }
  return canvas;
}
function jpegBytes(canvas){
  const encoded=canvas.toDataURL('image/jpeg',.89).split(',')[1],raw=atob(encoded);
  return Uint8Array.from(raw,char=>char.charCodeAt(0));
}
export function downloadFlashcardPdf({answer,info,view}){
  const location=translateRegion(info.location),pages=[front(view,location),back(answer,info,location)].map(jpegBytes);
  const blob=imagePagesPdf(pages,WIDTH,HEIGHT),url=URL.createObjectURL(blob);
  const name=info.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').slice(0,60)||'structure';
  const link=document.createElement('a');link.href=url;link.download=`INNOVA-flashcard-${name}.pdf`;
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
