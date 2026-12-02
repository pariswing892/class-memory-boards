'use strict';
for (const k of ['1A','1B','1C','1D']) {
  const d=checkedBoards[k].sourceTitles;
  Object.assign(classStories[k],{name:d.title,motto:d.subtitle,sections:['opening','lesson','group','activity','growth','art'].map(s=>d[s])});
}
function registered(c,rec) {
  return rec.stock==='mixed' && rec.size===(measuredSizes[c]||'wide') && rec.frame===classStories[c].frame;
}
function pristine(c,rec) {
  return Object.entries(checkedBoards[c].rec).every(([key,v])=>rec[key]===v);
}
const prepareOriginal=prepareBoard, renderOriginal=render;
prepareBoard=async function(c,mode,rec=record(c)) {
  const ready=prepareOriginal(c,mode,rec);
  const names=registered(c,rec)?['board-'+c]:['empty-'+c,'pupils-'+c];
  await Promise.all([ready,...names.map(loadAsset)]);
};
let fittingRegisteredGround=false;
paintBoardGround=function(ctx,paper,slot,image,c) {
  if(fittingRegisteredGround){ctx.drawImage(image,0,0,paper.w,paper.h);return}
  const ground=boardPictures.get('empty-'+c),figures=boardPictures.get('pupils-'+c);
  if(!ground||!figures)throw Error('場景仍在載入');
  const sc=Math.max(paper.w/ground.naturalWidth,paper.h/ground.naturalHeight);
  const w=ground.naturalWidth*sc,h=ground.naturalHeight*sc;
  ctx.drawImage(ground,(paper.w-w)/2,(paper.h-h)/2,w,h);
  contain(ctx,figures,{x:slot.x+slot.w*.04,y:slot.y+slot.h*.04,w:slot.w*.92,h:slot.h*.92});
};
render=function(canvas,c,rec,width) {
  if(!registered(c,rec))return renderOriginal(canvas,c,rec,width);
  const meta=checkedBoards[c],[w,h]=meta.paper;
  canvas.width=width;canvas.height=Math.round(width*h/w);
  const ctx=canvas.getContext('2d');ctx.scale(width/w,canvas.height/h);ctx.imageSmoothingQuality='high';
  if(pristine(c,rec)){ctx.drawImage(boardPictures.get('board-'+c),0,0,w,h);return}
  if(!meta.special) {
    fittingRegisteredGround=true;
    try{renderOriginal(canvas,c,rec,width)}finally{fittingRegisteredGround=false}
    const draw=canvas.getContext('2d');draw.setTransform(width/w,0,0,canvas.height/h,0,0);draw.fillStyle='white';
    for(const box of meta.stock) draw.fillRect(...box);
    return;
  }
  ctx.drawImage(boardPictures.get('board-'+c),0,0,w,h);
  writeSpecialTitles(ctx,meta,rec);
};
function writeSpecialTitles(ctx,meta,rec) {
  for (const [key,rows] of Object.entries(meta.labels)) {
    const value=rec[key];
    if(rows.length===1){const [x,y,size,limit,col]=rows[0];textFit(ctx,value,x,y,limit,size,col,500);continue}
    const chars=Array.from(value);
    if(!chars.length)continue;
    const [x,y,size,limit,col]=rows[0],end=rows[rows.length-1][1];
    const step=(end-y)/(rows.length-1);
    const usable=step*(rows.length-1)+size;
    const line=usable/chars.length,top=(y+end)/2;
    chars.forEach((v,i)=>textFit(ctx,v,x,top+(i-(chars.length-1)/2)*line,limit,Math.min(size,line*.93),col,500));
  }
}
