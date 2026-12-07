const clinic='https://my.clevelandclinic.org/health/';
const nci='https://training.seer.cancer.gov/anatomy/muscular/groups/';
const brainSource=clinic+'body/22638-brain';
const nerveSource=clinic+'body/21202-nervous-system';
const organSource=clinic+'articles/organs-in-the-body';
const part=(name,location,description,connection,source)=>({name,location,description,connection,source});
export const parts={
  head:part('Head & neck','Head and upper neck','Muscles in this region support head movement, facial expression, and chewing.','The sternocleidomastoid helps turn and bend the neck.',nci+'head_neck.html'),
  shoulders:part('Shoulder muscles','Around the shoulder joint','The deltoid lifts the arm away from the body. Shoulder muscles also position and stabilize the upper arm.','Their tendons connect muscles to the bones they move.',nci+'upper.html'),
  chest:part('Chest muscles','Front of the upper torso','The pectoral muscles move the upper arm toward the body and help bring it forward.','They work with shoulder and arm muscles during pushing movements.',nci+'trunk.html'),
  back:part('Back muscles','Back and sides of the torso','Back muscles help move the shoulders and arms and support the trunk.','The latissimus dorsi helps draw the arm downward and backward.',nci+'trunk.html'),
  abdomen:part('Abdominal muscles','Front and sides of the abdomen','These muscles bend and rotate the trunk and help support the abdominal contents.','Rectus abdominis runs vertically; the obliques run diagonally.',nci+'trunk.html'),
  upperArms:part('Upper-arm muscles','Between the shoulder and elbow','Biceps and triceps act across the elbow: biceps helps bend it, while triceps straightens it.','Opposing muscle groups work together to control movement.',nci+'upper.html'),
  forearms:part('Forearm muscles','Between the elbow and wrist','Forearm muscles move the wrist, hand, and fingers.','Long tendons carry the pull of many forearm muscles into the hand.',nci+'upper.html'),
  hands:part('Hand region','Wrist, palm, and fingers','Muscles and tendons work together to position the fingers and produce a grip.','This preview shows the hand outline; its individual muscles are not modeled.',nci+'upper.html'),
  hips:part('Hip muscles','Around the pelvis','Muscles around the hip move the thigh and support the pelvis.','The gluteal muscles are part of this group.',nci+'lower.html'),
  thighs:part('Thigh muscles','Between the hip and knee','Quadriceps straighten the knee; hamstrings help bend it.','These groups work together during walking and climbing.',nci+'lower.html'),
  knees:part('Knee region','Between the thigh and lower leg','Muscles above and below the knee act through tendons to control the joint.','The quadriceps extend the knee.',nci+'lower.html'),
  calves:part('Lower-leg muscles','Between the knee and ankle','Calf muscles help point the foot downward. Other lower-leg muscles lift the foot.','These movements help you push off and clear the ground when walking.',nci+'lower.html'),
  feet:part('Foot region','Ankle, foot, and toes','Muscles and tendons control foot and toe movement.','This preview shows a simplified outline, not the individual foot muscles.',nci+'lower.html'),
  cerebrum:part('Cerebrum','Upper and largest part of the brain','The cerebrum supports conscious movement, sensory interpretation, language, memory, and reasoning.','It has two hemispheres, connected by bundles of nerve fibers.',brainSource),
  cerebellum:part('Cerebellum','Lower back of the brain','The cerebellum helps coordinate movement, balance, posture, and fine motor skills.','It works with other brain regions to make movements more coordinated.',brainSource),
  brainstem:part('Brainstem','Base of the brain','The brainstem connects the brain with the spinal cord and regulates functions such as breathing and heart rate.','It is a route for signals traveling between the brain and body.',brainSource),
  spinal:part('Spinal cord','Inside the vertebral column','The spinal cord carries signals between the brain and body and participates in reflexes.','Together, the brain and spinal cord make up the central nervous system.',nerveSource),
  peripheral:part('Peripheral nerves','Branching throughout the body','Peripheral nerves carry sensory information toward the central nervous system and commands toward muscles and organs.','They connect the brain and spinal cord with the rest of the body.',nerveSource),
  lungs:part('Lungs','Chest, on either side of the heart','The lungs exchange gases: oxygen enters the blood and carbon dioxide leaves it.','Air arrives through the trachea and branching airways.',clinic+'body/21205-respiratory-system'),
  airways:part('Trachea & bronchi','Neck and upper chest','These passages carry air toward and away from the lungs.','The trachea branches into the bronchi, which divide further inside the lungs.',clinic+'body/21205-respiratory-system'),
  heart:part('Heart','Chest, between the lungs','The heart pumps blood through the lungs and the rest of the body.','It is the main organ of the cardiovascular system.',clinic+'body/21704-heart'),
  kidneys:part('Kidneys & ureters','Back of the abdomen','The kidneys filter blood to form urine. Ureters carry urine to the bladder.','They belong to the urinary system.',clinic+'body/21824-kidney'),
  liver:part('Liver','Upper-right abdomen','The liver processes nutrients and produces bile, which helps digest fats.','It contributes to digestion even though food does not pass through it.',clinic+'body/7041-digestive-system'),
  stomach:part('Stomach','Upper-left abdomen','The stomach mixes food with digestive juices before passing it to the small intestine.','It connects the esophagus to the small intestine.',clinic+'body/7041-digestive-system'),
  esophagus:part('Esophagus','From the throat to the stomach','The esophagus moves swallowed food toward the stomach.','It is part of the digestive tract.',clinic+'body/7041-digestive-system'),
  spleen:part('Spleen','Upper-left abdomen','The spleen helps filter blood and supports immune defenses.','It is part of the lymphatic and immune systems.',clinic+'body/21567-spleen'),
  pancreas:part('Pancreas','Upper abdomen, behind the stomach','The pancreas supplies digestive enzymes and makes hormones that help regulate blood sugar.','It contributes to both digestion and the endocrine system.',clinic+'body/7041-digestive-system'),
  intestines:part('Intestines','Central and lower abdomen','The small intestine absorbs nutrients. The large intestine absorbs water and helps form stool.','Together, they make up the lower part of the digestive tract.',clinic+'body/7041-digestive-system'),
  bladder:part('Urinary bladder','Pelvis','The bladder stores urine until it is released from the body.','Urine reaches it from the kidneys through the ureters.',clinic+'body/21824-kidney')
};

// Preview identifiers also form the contract for future detailed model meshes.
// Assign userData.part to an imported mesh or its parent group to enable picking.
export function tagPart(id,object){object.traverse(child=>{child.userData.part=id;});return object;}

export function registerPreviewParts(layers){
  for(const object of layers[0].children){
    const {x,y,z}=object.position;const ax=Math.abs(x);
    let id;
    if(y>6.5)id='head';
    else if(ax>.85&&y>5.9)id='shoulders';
    else if(ax>1&&y>4.93)id='upperArms';
    else if(ax>1&&y>3.9)id='forearms';
    else if(ax>1)id='hands';
    else if(y>5.85)id=z<0?'back':'chest';
    else if(y>4.35)id=z<0?'back':'abdomen';
    else if(y>3.85)id='hips';
    else if(y>2.3)id='thighs';
    else if(y>1.9)id='knees';
    else if(y>.5)id='calves';
    else id='feet';
    tagPart(id,object);
  }
  for(const layerIndex of [1,2]){
    const brain=layers[layerIndex].children[0];
    for(const object of brain.children){
      let y=object.position.y;
      if(object.geometry){object.geometry.computeBoundingBox();const box=object.geometry.boundingBox;y+=(box.min.y+box.max.y)/2;}
      tagPart(y<-.55?'brainstem':y<-.25?'cerebellum':'cerebrum',object);
    }
  }
  for(const object of layers[2].children.slice(1)){
    if(object.isMesh&&object.geometry?.type==='TubeGeometry'){
      const path=object.geometry.parameters.path.points;
      tagPart(path.every(p=>Math.abs(p.x)<.13)?'spinal':'peripheral',object);
    }else object.userData.part=null; // Vertebral reference is not nervous tissue.
  }
}
