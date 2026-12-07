// Preserve the physical viewport's aspect ratio at a UHD drawing resolution.
export function displayRenderSize(width,height,limit=16384){
 const scale=Math.min(3840,limit)/Math.max(width,height,1);
 return {width:Math.max(1,Math.round(width*scale)),height:Math.max(1,Math.round(height*scale))};
}

// The entire box can rotate around the vertical axis. Fit its enclosing cylinder
// against all four perspective planes, including tilted viewing directions.
export function rotatingFitDistance(size,axes,aspect,fov,padding=1.1){
 const radius=Math.hypot(size.x,size.z)/2,halfHeight=size.y/2;
 const vertical=Math.tan(fov*Math.PI/360),horizontal=vertical*Math.max(.01,aspect);
 const support=v=>radius*Math.hypot(v.x,v.z)+halfHeight*Math.abs(v.y);
 let distance=0;
 for(const [axis,tangent] of [[axes.right,horizontal],[axes.up,vertical]]){
  for(const sign of [-1,1])distance=Math.max(distance,support({x:axes.back.x+sign*axis.x/tangent,y:axes.back.y+sign*axis.y/tangent,z:axes.back.z+sign*axis.z/tangent}));
 }
 return Math.max(.18,distance*padding);
}

export function placeTag(anchor,width,height,bounds,occupied=[],side=1){
 const margin=8,gap=20;
 const clamp=(v,min,max)=>Math.max(min,Math.min(v,Math.max(min,max)));
 let best=null;
 for(const offset of [0,-1,1,-2,2,-3,3]){
  for(const direction of [side,-side]){
   const x=clamp(anchor.x+(direction>0?gap:-width-gap),margin,bounds.width-width-margin);
   const y=clamp(anchor.y-height/2+offset*(height+gap/2),margin,bounds.height-height-margin);
   const rect={x,y,width,height};
   const overlap=occupied.reduce((sum,r)=>sum+Math.max(0,Math.min(x+width,r.x+r.width)-Math.max(x,r.x))*Math.max(0,Math.min(y+height,r.y+r.height)-Math.max(y,r.y)),0);
   if(!best||overlap<best.overlap)best={...rect,overlap};
   if(!overlap)return rect;
  }
 }
 return best;
}
