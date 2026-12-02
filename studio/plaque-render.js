'use strict';
// Each measured template has one class/name plaque, one caption and six group plaques.
const frameKeys=['classTitle','subtitle','opening','lesson','group','activity','growth','art'];
const frameNames=['班名及主標題','副標題','第一分區','第二分區','第三分區','第四分區','第五分區','第六分區'];
const originalBoardRender=render, originalPrepareFrames=prepareBoard;
let collectingBoxes=null;
function collectBox(key,b){
  if(!collectingBoxes)return false;
  collectingBoxes[key]=[b.x,b.y,b.w,b.h];return true;
}
function layoutId(rec){return [rec.size,rec.stock,rec.frame].join('/')}
function savedFrames(rec){const frames=rec.frameLayouts?.[layoutId(rec)];return Array.isArray(frames)?frames:null}
function nativeFrame(c,key){return plaqueData[c].frames[key]}
function fromBounds(id,b){
  return {id,template:id,x:b[0],y:b[1],w:b[2],h:b[3],baseW:b[2],baseH:b[3]};
}
function untouched(frame,defaults){
  const orig=defaults.find(v=>v.id===frame.id);
  return !!orig && ['x','y','w','h'].every(key=>Math.abs(orig[key]-frame[key])<.001);
}
const acquiredAltBoxes=new Map();
function boardWithoutPlaques(cv,c,rec,width){
  const size=sizes[rec.size];cv.width=width;cv.height=Math.round(width*size.h/size.w);
  if(registered(c,rec)){
    const ctx=cv.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(boardPictures.get('unplated-'+c),0,0,cv.width,cv.height);return;
  }
  const empty={...rec};for(const key of keys)empty[key]='';
  collectingBoxes={};
  try{
    originalBoardRender(cv,c,empty,width);
    acquiredAltBoxes.set(c+layoutId(rec),collectingBoxes);
  }finally{collectingBoxes=null}
}
function defaultFrames(c,rec){
  const measured=registered(c,rec);
  const boxes=acquiredAltBoxes.get(c+layoutId(rec));
  return frameKeys.map(key=>fromBounds(key,measured?nativeFrame(c,key).box:boxes[key]));
}
// Emblems drawn on newly added plaques follow the individual class topic.
const classEmblems={
 '1A':'M-6 2 Q-4 -1 -3 -5 Q0 -3 2 -5 Q4 -2 6 2 Z M-5 4 H5',
 '1B':'M-6 0 Q0 8 6 0 Z M-3 -2 Q-5 -4 -2 -6 M1 -2 Q-1 -4 2 -6',
 '1C':'M0 -6 L5 -2 3 4 0 6 -4 3 -5 -2 Z M-5 -2 L3 4 M0 -6 V6',
 '1D':'M-6 -4 Q-3 -5 0 -2 Q3 -5 6 -4 V4 Q3 3 0 6 Q-3 3 -6 4 Z M0 -2 V6',
 '2A':'M-6 -5 H5 V6 H-6 Z M-6 -5 L5 6 M-6 6 L5 -5 M0 0 V6',
 '2B':'M-6 -1 Q0 -5 6 -1 L0 6 Z M0 -5 V-2 M-4 0 Q0 2 4 0',
 '2C':'M0 -6 L5 -2 0 4 -5 -2 Z M-5 -2 H5 M0 -6 V4 Q-4 8 -6 4',
 '2D':'M-6 -4 Q-2 -3 0 0 Q2 -3 6 -4 V4 Q2 3 0 0 Q-2 3 -6 4 Z',
 '3A':'M-6 -1 L0 -5 6 -1 Z M-4 0 V5 H4 V0 M-1 5 V1 H1 V5',
 '3B':'M-6 -2 Q0 -6 6 -2 V3 Q0 7 -6 3 Z M-6 -2 Q0 2 6 -2 M-3 0 V3 M3 0 V3',
 '3C':'M-6 -2 L0 -5 6 -2 Z M-5 -1 V5 H-2 V2 Q0 -1 2 2 V5 H5 V-1',
 '3D':'M-6 5 H6 M-5 5 V-4 H5 V5 M-3 5 C-9 -4 9 -4 3 5',
 '4A':'M-6 -1 Q0 -4 6 -1 V3 Q0 7 -6 3 Z M-6 -1 Q0 3 6 -1 M-2 -3 Q-3 -5 -1 -6',
 '4B':'M-6 -1 Q0 -6 6 -1 L4 4 Q0 6 -4 4 Z M-4 -1 Q0 2 4 -1',
 '4C':'M-6 2 Q-5 -8 3 -4 Q6 -2 6 2 Q0 6 -6 2 Z M-3 -3 L3 2 M0 -4 L4 0 M-4 0 L0 -4',
 '4D':'M-5 -3 H3 L2 4 H-3 Z M3 -2 Q8 -3 5 1 L3 2 M-6 6 H5',
 '5A':'M-5 5 Q-7 -4 5 -6 Q7 4 -4 4 Z M-5 5 L3 -3',
 '5B':'M-6 -5 H6 V5 H-6 Z M-6 0 H6 M-2 -2 H2 M-2 3 H2',
 '5C':'M0 -1 C-7 -9 -7 0 -2 1 C-8 6 -1 7 0 2 C4 8 8 4 2 1 C9 -1 6 -7 1 -2 C4 -9 -3 -9 0 -1 Z',
 '5D':'M-6 -2 L6 -5 M-4 -2 L-6 3 H-1 Z M4 -4 V1 M2 2 H6',
 '6A':'M0 -6 C-2 -2 -6 0 -5 3 C-4 8 5 7 5 2 Q4 -1 0 -6 Z',
 '6B':'M-5 0 Q-3 -6 3 -4 L5 -2 M5 -5 V-2 H2 M5 1 Q2 7 -4 3 M-5 5 V2 H-2',
 '6C':'M-6 0 Q-1 -6 4 -1 L6 -4 V4 L4 1 Q-1 6 -6 0 Z M-2 -1 H-1',
 '6D':'M-5 5 Q-3 0 0 -1 Q0 -6 5 -6 Q6 -1 1 0 M0 2 Q-5 -4 -6 -2 Q-6 3 -1 3'
};
const pathCache=new Map();
function shape(path){if(!pathCache.has(path))pathCache.set(path,new Path2D(path));return pathCache.get(path)}
function paintFrame(ctx,c,rec,frame){
  const tpl=nativeFrame(c,frame.template),[ox,oy,ow,oh]=tpl.box;
  ctx.save();ctx.translate(frame.x,frame.y);ctx.scale(frame.w/ow,frame.h/oh);ctx.translate(-ox,-oy);
  ctx.lineJoin='round';ctx.lineCap='round';
  for(const part of tpl.paths){
    const p=shape(part.path);
    if(part.fill){ctx.fillStyle=part.fill;ctx.fill(p)}
    if(part.stroke){ctx.strokeStyle=part.stroke;ctx.lineWidth=part.weight;ctx.stroke(p)}
  }
  if(frame.custom){
    const dark=frame.template==='classTitle',ink=dark?checkedBoards[c].labels.title[0][4]:checkedBoards[c].labels.subtitle[0][4];
    const radius=Math.min(oh*.31,ow*.095);
    for(const dir of [-1,1]){
      ctx.save();ctx.translate(ox+ow/2+dir*(ow*.5-radius*1.65),oy+oh/2);
      ctx.scale(radius/7,radius/7);ctx.lineWidth=1.2;ctx.strokeStyle=ink;ctx.stroke(shape(classEmblems[c]));ctx.restore();
    }
    textFit(ctx,frame.text,ox+ow/2,oy+oh/2,ow-radius*6,oh*.54,ink,500);
  }else if(registered(c,rec)){
    const labels={};for(const key of tpl.fields)labels[key]=checkedBoards[c].labels[key];
    writeSpecialTitles(ctx,{labels},rec);
  }
  ctx.restore();
  if(!frame.custom && !registered(c,rec)){
    const {x,y,w,h}=frame;
    tpl.fields.forEach((key,i)=>{
      const ink=checkedBoards[c].labels[key][0][4],value=rec[key];
      if(tpl.fields.length===2){
        textFit(ctx,value,x+w/2,y+h*(i?.69:.29),w*.84,h*(i?.41:.28),ink,500);
      }else if(h>w*1.45 && value){
        const chars=Array.from(value),step=h*.8/chars.length;
        chars.forEach((ch,j)=>textFit(ctx,ch,x+w/2,y+h*.1+step*(j+.5),w*.75,step*.87,ink,500));
      }else textFit(ctx,value,x+w/2,y+h/2,w*.82,h*.57,ink,500);
    });
  }
}
function drawFrames(cv,c,rec,frames){
  const {w,h}=sizes[rec.size],ctx=cv.getContext('2d');
  ctx.save();ctx.setTransform(cv.width/w,0,0,cv.height/h,0,0);
  for(const f of frames)paintFrame(ctx,c,rec,f);
  ctx.restore();
}
prepareBoard=async function(c,mode,rec=record(c)){
  await Promise.all([originalPrepareFrames(c,mode,rec),savedFrames(rec)&&registered(c,rec)?loadAsset('unplated-'+c):null]);
};
render=function(cv,c,rec,width){
  const frames=savedFrames(rec);
  if(!frames)return originalBoardRender(cv,c,rec,width);
  boardWithoutPlaques(cv,c,rec,width);drawFrames(cv,c,rec,frames);
};
function intersects(a,b){return a.x<b.x+b.w && b.x<a.x+a.w && a.y<b.y+b.h && b.y<a.y+a.h}
function touchesPolygon(rect,poly){
  let points=poly;
  for(const [axis,edge,sign] of [[0,rect.x,1],[0,rect.x+rect.w,-1],[1,rect.y,1],[1,rect.y+rect.h,-1]]){
    const next=[];
    points.forEach((v,i)=>{
      const u=points[(i+points.length-1)%points.length],a=(v[axis]-edge)*sign,b=(u[axis]-edge)*sign;
      if(a>=0)next.push(v);
      if((a>=0)!==(b>=0)){const t=a/(a-b);next.push([v[0]+t*(u[0]-v[0]),v[1]+t*(u[1]-v[1])])}
    });points=next;
  }
  return points.length>2 && Math.abs(points.reduce((sum,v,i)=>{const u=points[(i+1)%points.length];return sum+v[0]*u[1]-u[0]*v[1]},0))>.00001;
}
function protectedAreas(c,rec){
  const {w,h}=sizes[rec.size];
  if(registered(c,rec)){
    const info=plaqueData[c];
    return {boxes:[...checkedBoards[c].stock,...info.reliefs].map(r=>box(...r)),polys:info.zones.map(p=>p.map(([x,y])=>[x*w,y*h]))};
  }
  const ref=usesReferenceLayout(rec),layout=ref?referenceLayout(c,rec.size,rec.stock):layoutFor(c,rec.size);
  return {boxes:[ref?layout.scene:layout.figure,...layout.sections.flatMap(s=>ref?s.plan.openings:s.openings)],polys:[]};
}
function conflictOf(f,frames,areas,paper){
  if(f.x<-.001||f.y<-.001||f.x+f.w>paper.w+.001||f.y+f.h>paper.h+.001)return '文字框超出板面';
  if(frames.some(other=>other.id!==f.id && intersects(f,other)))return '文字框互相重疊';
  if(areas.boxes.some(b=>intersects(f,b))||areas.polys.some(p=>touchesPolygon(f,p)))return '文字框遮擋了作品、人物或主題元素';
  return '';
}
function frameConflict(c,rec,frames){
  const defaults=defaultFrames(c,rec),areas=protectedAreas(c,rec);
  for(const f of frames)if(!untouched(f,defaults)){
    const problem=conflictOf(f,frames,areas,sizes[rec.size]);if(problem)return problem;
  }
  return '';
}
