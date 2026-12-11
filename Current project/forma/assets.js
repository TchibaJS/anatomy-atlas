import * as THREE from 'forma/vendor/three.module.js';

import {GLTFLoader} from 'forma/vendor/GLTFLoader.js';

import {DRACOLoader} from 'forma/vendor/DRACOLoader.js';

import {parts} from 'forma/parts.js';



export const modelLibrary=[
 {id:'body-overview',name:'Overview of the body',subtitle:'Full-body anatomy overview',region:'All available anatomical layers'},
 {id:'z-organs',name:'Internal organs',subtitle:'Z-Anatomy / BodyParts3D · Organ atlas',region:'Digestive, respiratory, urinary, reproductive, and heart structures'},

  {id:'brain-atlas',name:'Brain atlas',subtitle:'89 color-coded brain structures   BodyParts3D / DBCLS',region:'Brain'},

  {id:'atlas',name:'Body atlas',subtitle:'Select male or female anatomy',region:'Full-body atlas · choose one anatomy model'},

  {id:'overview-skeleton',name:'Skeleton overview',subtitle:'Original full-height skeletal model',region:'Axial skeleton and right-side limbs'},

  {id:'overview-colored-skull',name:'Colored skull',subtitle:'Color-coded cranial and facial structures',region:'Head'},

  {id:'colored-skull-base',name:'Skull base',subtitle:'Dedicated view of the cranial base',region:'Base of the skull'},

  {id:'exploded-view-skull',name:'Exploded skull',subtitle:'Separated bones reveal their spatial relationships',region:'Head · exploded arrangement'},

  {id:'upper-limb',name:'Upper limb',subtitle:'Shoulder, arm, forearm, and hand',region:'Right upper limb and supporting trunk structures'},

  {id:'lower-limb',name:'Lower limb',subtitle:'Hip, thigh, leg, and foot',region:'Right lower limb and pelvis'},

  {id:'hand',name:'Hand',subtitle:'Dedicated hand anatomy with fine structures',region:'Right hand and wrist'}

  ,{id:'female-reference',name:'HuBMAP female reference anatomy',subtitle:'Female reference organs and tissue systems',region:'Female reference anatomy · HuBMAP / Visible Human Female',hidden:true}
  ,{id:'female-supplement',name:'Visible Human Female skeleton and lower-limb tissues',subtitle:'Female skeleton and supplied limb tissues',region:'Visible Human Female · complete skeleton and supplied soft tissues',hidden:true}
  ,{id:'female-bones-right',name:'Visible Human Female right-side bones',subtitle:'BoneHub Visible Human Female · right-side skeleton',region:'Visible Human Female · right-side skeleton',hidden:true}
  ,{id:'male-mirror',name:'Male body atlas · mirrored left structures',subtitle:'Left-side visual reconstruction',region:'Mirrored left side of the supplied male anatomy',hidden:true}

];

export const tissueIndex={bones:0,muscles:1,nerves:2,arteries:3,veins:3,connective:4,brain:5,organs:6};

export const tissueNames={organs:'Organ / visceral structure',brain:'Brain structure',bones:'Bone / dental structure',muscles:'Skeletal muscle',nerves:'Peripheral nerve',arteries:'Artery',veins:'Vein',connective:'Connective tissue'};

const definitions={
 organs:['This named structure is preserved from the Z-Anatomy organ atlas. Its source system is shown above.','Organs work together within body systems. Select a related structure to inspect its shape and spatial relationship.','https://training.seer.cancer.gov/anatomy/'],

 brain:['This named region is part of the supplied brain atlas. Its color and boundaries follow the source model. Use the structure picker to explore deep structures hidden beneath the surface.','Brain regions work together through networks of nerve cells. The source collection identifies the anatomical group of this structure.','https://my.clevelandclinic.org/health/body/22638-brain'],

 bones:['This skeletal structure contributes to support, protection, or movement. Its original shape and surface detail are preserved in this model.','Bones form joints with neighboring bones and provide attachment sites for muscles and connective tissues.','https://training.seer.cancer.gov/anatomy/skeletal/'],

 muscles:['Skeletal muscle contracts to produce movement and help stabilize the body. This view preserves the supplied muscle shape and its texture.','Muscles act on the skeleton through their attachments and receive commands through nerves.','https://training.seer.cancer.gov/anatomy/muscular/'],

 nerves:['Peripheral nerves carry signals between the central nervous system and the body. Explore this named pathway in relation to the surrounding structures.','Sensory pathways carry information toward the central nervous system; motor pathways carry commands toward muscles.','https://my.clevelandclinic.org/health/body/21202-nervous-system'],

 arteries:['Arteries carry blood away from the heart. This model shows a named segment or branch of the arterial network.','Arteries branch into smaller vessels that supply tissues. Switch to the vessel layer to follow the modeled network.','https://training.seer.cancer.gov/anatomy/cardiovascular/blood/classification.html'],

 veins:['Veins carry blood toward the heart. This model shows a named segment or tributary of the venous network.','Veins collect blood returning from tissues. Their paths often run near arteries, nerves, and muscles.','https://training.seer.cancer.gov/anatomy/cardiovascular/blood/classification.html'],

 connective:['Connective tissues support, link, cushion, or separate nearby anatomical structures. The original source label identifies this specific structure.','Ligaments connect bones, tendons transmit muscle force, and cartilage provides support or joint surfaces. The role depends on the structure selected.','https://training.seer.cancer.gov/anatomy/cells_tissues_membranes/tissues/connective.html']

};

const specific=[
 [/^Liver$/i,'The liver processes nutrients and produces bile to support digestion.','Bile passes through ducts toward the gallbladder and small intestine.'],
 [/^Stomach$/i,'The stomach stores and mixes food with digestive secretions.','It receives food from the oesophagus and empties into the duodenum.'],
 [/^Kidney/i,'The kidneys filter blood and help regulate water and dissolved substances.','Urine flows through the ureters toward the bladder.'],
 [/^Urinary bladder/i,'The urinary bladder stores urine before it leaves the body.','It receives urine from the ureters and empties through the urethra.'],
 [/^Pancreas$/i,'The pancreas produces digestive enzymes and hormones involved in blood glucose regulation.','Its digestive secretions reach the small intestine through ducts.'],
 [/lobe of .*lung/i,'This lung lobe participates in breathing and gas exchange.','Air reaches the lungs through the trachea and branching bronchi.'],
 [/ventricle$/i,'A heart ventricle pumps blood out of the heart.','The right ventricle pumps toward the lungs; the left pumps toward the body.'],
 [/atrium$/i,'A heart atrium receives blood returning to the heart.','Blood flows from each atrium through a valve into its corresponding ventricle.'],


 [/^Hippocampus/i,'The hippocampus helps form and organize memories.','It lies within the medial temporal region and connects with other memory-related structures.'],

 [/^Cerebellum/i,'The cerebellum helps coordinate movement, posture, and balance.','It communicates with the brainstem and other regions involved in movement.'],

 [/^Corpus Callosum/i,'The corpus callosum is a major bundle of nerve fibers connecting the cerebral hemispheres.','Its fibers allow information to pass between the two sides of the brain.'],

 [/^Thalamus/i,'The thalamus relays many sensory and motor signals to the cerebral cortex.','It connects with multiple cortical regions and participates in wider brain networks.'],

 [/^femur/i,'The femur is the thigh bone. It transmits load between the hip and knee.','Its upper end articulates with the pelvis; its lower end meets the tibia and patella.'],

 [/^humerus/i,'The humerus is the bone of the upper arm. It supports the lever system used to move the arm.','It meets the scapula at the shoulder and the radius and ulna at the elbow.'],

 [/^tibia/i,'The tibia is the main weight-bearing bone of the lower leg.','It links the knee region to the ankle and lies alongside the fibula.'],

 [/^fibula/i,'The fibula is the slender bone on the outer side of the lower leg.','It contributes to ankle stability and provides sites for muscle attachment.'],

 [/^radius/i,'The radius is the forearm bone on the thumb side. It participates in forearm rotation.','It works with the ulna and contributes to the wrist joint.'],

 [/^ulna/i,'The ulna is the forearm bone on the little-finger side. It forms a major part of the elbow joint.','It articulates with the humerus and the radius.'],

 [/^mandible/i,'The mandible forms the lower jaw and supports the lower teeth.','It articulates with the temporal bones at the jaw joints.'],

 [/^frontal bone/i,'The frontal bone forms the forehead and contributes to the roof of the eye sockets.','It joins neighboring skull bones at sutures.'],

 [/^parietal/i,'The parietal bones form much of the upper sides and roof of the cranium.','They meet each other and adjacent cranial bones at sutures.'],

 [/^occipital/i,'The occipital bone forms the back and part of the base of the cranium.','Its large opening, the foramen magnum, provides a passage between the cranial cavity and vertebral canal.'],

 [/^scapula/i,'The scapula, or shoulder blade, supports the shoulder region and provides many muscle attachments.','It articulates with the humerus and clavicle.'],

 [/canine|incisor|premolar|molar|teeth|tooth/i,'Teeth help cut, tear, or grind food. These dental structures retain the source model’s individual shapes.','Their roots are supported within sockets in the upper or lower jaw.']

];

const readable=name=>name.replace(/\.\d{3}$/,'').replace(/\.r\.?$/i,' (right)').replace(/\.l\.?$/i,' (left)').replaceAll('_',' ');

export function describe(meta,model){

  const fallback=definitions[meta.tissue];

  const fact=specific.find(([pattern])=>pattern.test(meta.name)&&(!/ventricle$|atrium$/i.test(meta.name)||meta.tissue==='organs'));

  const mirrored=Boolean(meta.mirroredFrom);
  parts[meta.id]={name:readable(meta.name),location:meta.region||model.region,description:(fact?.[1]||fallback[0])+(mirrored?' This left-side surface is mirrored from the supplied right-side model and is an approximate visual reference.':''),connection:fact?.[2]||fallback[1],

    source:fallback[2],sourceLabel:fallback[2].includes('cancer.gov')?'NCI anatomy reference':'Cleveland Clinic reference',

    modelLabel:model.name,originalName:meta.name,qualityLabel:mirrored?'Mirrored approximation':'Imported model',tissue:tissueNames[meta.tissue],triangles:meta.triangles,coverage:mirrored?'Mirrored approximation':fact?'Structure-specific overview':'General tissue overview',study:'Identify its shape, then compare its position with adjacent structures. Rotate the model and switch layers to see relationships that a single viewpoint can hide.'};
  return parts[meta.id];

}



const draco=new DRACOLoader();draco.setDecoderPath('./vendor/draco/');draco.setWorkerLimit(2);
draco._loadLibrary=(url,type)=>Promise.resolve(type==='arraybuffer'?window.FORMA_EMBEDDED.bytes('vendor/draco/'+url):new TextDecoder().decode(window.FORMA_EMBEDDED.bytes('vendor/draco/'+url)));

const loader=new GLTFLoader();loader.setDRACOLoader(draco);

let manifestPromise;

const cache=new Map();

export function manifest(){return manifestPromise??=fetch('./female-catalog.json?v=hra-organs-1').then(response=>{if(!response.ok)throw Error('Could not load the female model catalog');return response.json();}).then(female=>window.FORMA_EMBEDDED.catalog.concat(female));}

async function loadAsset(id,progress){

  if(!cache.has(id))cache.set(id,(async()=>{

    const catalog=await manifest(),entry=catalog.find(x=>x.id===id);

    if(!entry)throw Error('Model not found: '+id);

    const model=modelLibrary.find(m=>m.id===id);if(!model)throw Error('Model metadata is unavailable: '+id);
    progress?.('Loading '+model.name+'…');

    const embedded=window.FORMA_EMBEDDED.bytes(entry.url);
    const data=embedded||await fetch('./'+entry.url).then(response=>{if(!response.ok)throw Error('Could not load model '+entry.url);return response.arrayBuffer();});
    const gltf=await loader.parseAsync(data, '');

    gltf.scene.updateMatrixWorld(true);

    const byId=new Map(entry.objects.map(o=>[o.id,o]));
    const byName=new Map(entry.objects.filter(o=>o.sourceNode).map(o=>[o.sourceNode,o]));

    const records=[];

    gltf.scene.traverse(mesh=>{

      if(!mesh.isMesh)return;

      let node=mesh;while(node&&!node.userData.part&&!byName.has(node.name))node=node.parent;

      const meta=byId.get(node?.userData.part)||byName.get(node?.name);

      if(!meta)return;

      describe(meta,modelLibrary.find(m=>m.id===id));

      records.push({mesh,meta,matrix:mesh.matrixWorld.clone(),source:entry});

    });

    if(!records.length)throw Error('No selectable meshes were decoded from '+id);

    return {records,entry};

  })().catch(error=>{cache.delete(id);throw error;}));

  return cache.get(id);

}



export async function loadChoice(id,progress,side='male'){

  if(id!=='atlas'&&id!=='body-overview'){const asset=await loadAsset(id,progress);return {records:asset.records,sourceCount:1};}

  if(side==='female'){
    const loaded=[];
    for(const sourceId of ['female-reference','female-supplement','female-bones-right'])loaded.push(await loadAsset(sourceId,progress));
    return {records:loaded.flatMap(asset=>asset.records.map(record=>({...record,halfSide:'female'}))),sourceCount:3};
  }

  const ids=['overview-skeleton','upper-limb','lower-limb','hand','brain-atlas','z-organs'];

  const loaded=[];

  // Decode sequentially to limit peak memory on laptops and mobile browsers.

  for(const sourceId of ids)loaded.push(await loadAsset(sourceId,progress));

  const candidates=new Map();

  for(const asset of loaded)for(const meta of asset.entry.objects){

    const key=meta.tissue+':'+meta.canonical;

    const previous=candidates.get(key);

    const priority=ids.indexOf(asset.entry.id);

    if(!previous||meta.vertices>previous.meta.vertices||(meta.vertices===previous.meta.vertices&&priority>previous.priority))candidates.set(key,{meta,priority});

  }

  const chosen=new Set([...candidates.values()].map(v=>v.meta.id));

  let records=loaded.flatMap(a=>a.records).filter(r=>chosen.has(r.meta.id));

  // Matching topology/bounds signatures catch duplicate representations with spelling variations.

  const geometryChoices=new Map();

  for(const record of records){

    const key=record.meta.geometryKey;

    if(key&&!geometryChoices.has(key))geometryChoices.set(key,record.meta.id);

  }

  records=records.filter(r=>!r.meta.geometryKey||geometryChoices.get(r.meta.geometryKey)===r.meta.id).map(record=>({...record,halfSide:'male'}));

  // The supplied male limbs are mostly right sided (negative X). Reflect only
  // lateral structures: the brain, organs and structures crossing the midline
  // must retain their original anatomy.
  const lateralTissues=new Set(['bones','muscles','nerves','arteries','veins','connective']);
  const reflection=new THREE.Matrix4().makeScale(-1,1,1);
  const mirrorModel=modelLibrary.find(model=>model.id==='male-mirror');
  const mirrors=[];
  for(const record of records){
    const {meta,source,mesh,matrix}=record;
    if(!lateralTissues.has(meta.tissue))continue;
    const name=meta.name.replace(/[\u200b-\u200d\ufeff]/g,'').trim();
    if(/(?:\.l\.?|\bleft)\s*$/i.test(name))continue;
    mesh.geometry.computeBoundingBox();
    const box=mesh.geometry.boundingBox.clone().applyMatrix4(matrix);
    const explicitRight=/(?:\.r\.?|\bright)\s*$/i.test(name);
    const offMidline=box.min.x<-.04&&(explicitRight?box.max.x<.025:box.max.x<-.025);
    const suppliedRight=source.id==='hand'||source.id==='upper-limb'||source.id==='lower-limb'||source.id==='overview-skeleton';
    if(!offMidline||(!explicitRight&&!suppliedRight))continue;
    const leftName=explicitRight?name.replace(/\.r\.?\s*$/i,'.l').replace(/\bright\s*$/i,'left'):name+'.l';
    const leftMeta={...meta,id:'male-mirror--'+meta.id,name:leftName,canonical:meta.canonical+'.left',region:'Mirrored left side of the supplied male anatomy',mirroredFrom:meta.id};
    describe(leftMeta,mirrorModel);
    mirrors.push({...record,meta:leftMeta,matrix:reflection.clone().multiply(matrix)});
  }
  window.FORMA_MALE_MIRRORS=mirrors.map(record=>record.meta);
  window.dispatchEvent(new CustomEvent('forma:male-mirrors-ready',{detail:window.FORMA_MALE_MIRRORS}));
  records.push(...mirrors);

  return {records,sourceCount:6};

}



export function instantiate(record){

  const clone=record.mesh.clone(false);

  clone.material=Array.isArray(record.mesh.material)?record.mesh.material.map(m=>m.clone()):record.mesh.material.clone();

  clone.matrix.copy(record.matrix);clone.matrix.decompose(clone.position,clone.quaternion,clone.scale);

  clone.userData={...clone.userData,part:record.meta.id,sourceName:record.meta.name,tissue:record.meta.tissue,imported:true,outerCovering:/^female-hra--/.test(record.meta.id)&&/^(skin|subcutaneous abdominal adipose tissue)/i.test(record.meta.name)};

  for(const mat of Array.isArray(clone.material)?clone.material:[clone.material]){

    mat.userData.baseOpacity=record.meta.tissue==='organs'?(/pleura|omentum/i.test(record.meta.name)?.12:1):mat.opacity;
    mat.opacity=mat.userData.baseOpacity;mat.transparent=true;mat.side=THREE.DoubleSide;
    if(record.meta.tissue==='organs'){
      const name=record.meta.name.toLowerCase();
      const color=/liver/.test(name)?0x984937:/gallbladder|bile/.test(name)?0x63834d:/kidney|renal/.test(name)?0x9d4555:/stomach|oesophag/.test(name)?0xd58a89:/colon|appendix/.test(name)?0xae727f:/intestin|duoden|jejun/.test(name)?0xd6a07b:/atrium|ventricle|leaflet|papillary|coronary/.test(name)?0xb74450:/lung/.test(name)?0xd58b7e:/pancrea/.test(name)?0xd2ae59:/spleen/.test(name)?0x83516f:/bladder|ureter|urethra/.test(name)?0xd2ad70:/bronch|trachea/.test(name)?0xc5b69c:/pleura|omentum|mesocolon/.test(name)?0xc1ac92:0xb87d6c;
      mat.color.setHex(color);
      // Some source shaders export as white emission, washing out the organ colors.
      // Use explicit diffuse colors and remove that glow for the interactive atlas.
      if(mat.emissive)mat.emissive.setHex(0x000000);
      if('emissiveIntensity' in mat)mat.emissiveIntensity=0;
      mat.vertexColors=false;
      mat.alphaMap=null;mat.alphaTest=0;mat.depthTest=true;
      if('transmission' in mat)mat.transmission=0;
      mat.metalness=0;mat.roughness=.64;
      mat.needsUpdate=true;
    }

    if(mat.map)mat.map.anisotropy=8;if(mat.normalMap)mat.normalMap.anisotropy=8;

  }

  return clone;

}

