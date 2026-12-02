'use strict';
const frameDialog=$('frameEditor'),frameCanvas=$('frameCanvas'),framePicker=$('frameList');
let session=null,drag=null,openingEditor=false;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
function selectedFrame(){return session.frames.find(f=>f.id===session.selected)}
function frameLabel(f){return f.custom?(f.text.trim()||'自訂文字框')+'（'+f.number+'）':frameNames[frameKeys.indexOf(f.id)]}
function checkpoint(){
  session.history.push({frames:structuredClone(session.frames),words:{...session.words},selected:session.selected});
  if(session.history.length>60)session.history.shift();$('frameUndo').disabled=false;
}
function positionOnCanvas(e){
  const r=frameCanvas.getBoundingClientRect();
  return {x:(e.clientX-r.left)*session.size.w/r.width,y:(e.clientY-r.top)*session.size.h/r.height};
}
function previewEditor(){
  const s=session,cv=frameCanvas;
  const ctx=cv.getContext('2d');ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(s.base,0,0);
  drawFrames(cv,s.c,{...s.rec,...s.words},s.frames);
  const f=selectedFrame();
  const issue=frameConflict(s.c,s.rec,s.frames);
  const message=$('frameMessage');message.textContent=issue?issue+'，請移位或縮小。':'拖動框身移位，拖動右下角等比縮放。';
  message.classList.toggle('conflict',!!issue);$('frameApply').disabled=!!issue;
  if(f){
    const ux=cv.width/s.size.w,uy=cv.height/s.size.h,pixel=cv.width/Math.max(1,cv.clientWidth);
    const x=f.x*ux,y=f.y*uy,w=f.w*ux,h=f.h*uy;
    ctx.save();ctx.strokeStyle='#fff';ctx.lineWidth=3.5*pixel;ctx.strokeRect(x,y,w,h);
    ctx.strokeStyle='#17695c';ctx.lineWidth=1.6*pixel;ctx.setLineDash([6*pixel,4*pixel]);ctx.strokeRect(x,y,w,h);
    ctx.setLineDash([]);ctx.fillStyle='#17695c';ctx.fillRect(x+w-4.5*pixel,y+h-4.5*pixel,9*pixel,9*pixel);ctx.restore();
    const pct=Math.round(f.w/f.baseW*100);$('frameScale').value=pct;$('framePct').textContent=pct+'%';
  }else{$('framePct').textContent=''}
}
function controls(){
  const f=selectedFrame();
  framePicker.replaceChildren(...session.frames.map(v=>new Option(frameLabel(v),v.id)));
  framePicker.value=f?.id||'';
  const main=f?.id==='classTitle';
  $('frameLine2Label').hidden=!main;
  $('frameLine2').value=main?session.words.classTitle:'';
  $('frameText').value=f?(f.custom?f.text:session.words[main?'title':f.id]):'';
  for(const id of ['frameDelete','frameText','frameScale'])$(id).disabled=!f;
  $('frameUndo').disabled=!session.history.length;
  previewEditor();
}
$('openFrames').onclick=async()=>{
  if(openingEditor)return;
  openingEditor=true;
  const c=active,rec=record(c),originalLayout=layoutId(rec);
  try{
    await Promise.all([prepareBoard(c,rec.size,rec),registered(c,rec)?loadAsset('unplated-'+c):null]);
    if(c!==active||originalLayout!==layoutId(record(c)))return;
    const base=document.createElement('canvas');boardWithoutPlaques(base,c,rec,1800);
    const frames=structuredClone(savedFrames(rec)||defaultFrames(c,rec)),words=Object.fromEntries(keys.map(k=>[k,rec[k]]));
    session={c,rec,size:sizes[rec.size],base,frames,words,selected:frames[0]?.id,history:[]};
    frameCanvas.width=base.width;frameCanvas.height=base.height;
    $('frameHeading').textContent=boardName(c)+'　編輯文字框';
    frameDialog.showModal();controls();
  }catch(err){console.error(err);$('artStatus').textContent='未能載入題牌，請重新開啟編輯器。'}
  finally{openingEditor=false}
};
frameDialog.addEventListener('close',()=>{session=null;drag=null});
$('frameCancel').onclick=()=>frameDialog.close();
framePicker.onchange=()=>{session.selected=framePicker.value;controls()};
$('frameUndo').onclick=()=>{
  const snap=session.history.pop();if(!snap)return;
  Object.assign(session,snap);controls();
};
$('frameDelete').onclick=()=>{
  const f=selectedFrame();if(!f)return;
  checkpoint();const i=session.frames.indexOf(f);session.frames.splice(i,1);
  session.selected=session.frames[Math.min(i,session.frames.length-1)]?.id;controls();
};
function findSpace(f){
  const {c,rec,frames,size}=session,areas=protectedAreas(c,rec);
  for(const scale of [1,.8,.65,.5,.35,.2]){
    f.w=f.baseW*scale;f.h=f.baseH*scale;
    for(let y=.4;y+f.h<size.h;y+=Math.min(f.h/2,1.3)){
      for(let x=.4;x+f.w<size.w;x+=1.2){
        f.x=x;f.y=y;if(!conflictOf(f,frames,areas,size))return;
      }
    }
  }
  f.x=(size.w-f.w)/2;f.y=(size.h-f.h)/2;
}
$('frameAdd').onclick=()=>{
  const {c,size,frames}=session,style=$('frameStyle').value;
  const template=style==='major'?'classTitle':style==='slim'?'subtitle':
    sectionKeys.find(key=>nativeFrame(c,key).box[2]>nativeFrame(c,key).box[3]*1.3)||'subtitle';
  const origin=nativeFrame(c,template).box,unit=Math.min(1,size.w*.20/origin[2],size.h*.12/origin[3]);
  const number=1+Math.max(0,...frames.filter(f=>f.custom).map(f=>f.number));
  const f={id:'extra-'+crypto.randomUUID(),template,text:'',custom:true,number,baseW:origin[2]*unit,baseH:origin[3]*unit};
  checkpoint();findSpace(f);frames.push(f);session.selected=f.id;controls();$('frameText').focus();
};
function updateWords(e){
  const f=selectedFrame();if(!f)return;
  checkpoint();
  if(e.target.id==='frameLine2')session.words.classTitle=e.target.value;
  else if(f.custom){f.text=e.target.value;framePicker.selectedOptions[0].textContent=frameLabel(f)}
  else session.words[f.id==='classTitle'?'title':f.id]=e.target.value;
  previewEditor();
}
$('frameText').oninput=updateWords;$('frameLine2').oninput=updateWords;
function resizeFrame(f,factor){
  const max=Math.min(3,session.size.w/f.baseW,session.size.h/f.baseH);
  const scale=clamp(factor,.2,max);f.w=f.baseW*scale;f.h=f.baseH*scale;
  f.x=clamp(f.x,0,session.size.w-f.w);f.y=clamp(f.y,0,session.size.h-f.h);
}
$('frameScale').oninput=e=>{const f=selectedFrame();if(f){checkpoint();resizeFrame(f,Number(e.target.value)/100);previewEditor()}};
function pickCorner(f,p){
  const r=frameCanvas.getBoundingClientRect();
  return Math.abs(f.x+f.w-p.x)<=11*session.size.w/r.width && Math.abs(f.y+f.h-p.y)<=11*session.size.h/r.height;
}
frameCanvas.onpointerdown=e=>{
  if(drag||!e.isPrimary||e.button!==0)return;
  const p=positionOnCanvas(e);let f=selectedFrame();
  const resizing=f&&pickCorner(f,p);
  if(!resizing)f=session.frames.slice().reverse().find(b=>p.x>=b.x && p.x<=b.x+b.w && p.y>=b.y && p.y<=b.y+b.h);
  if(!f)return;
  session.selected=f.id;controls();frameCanvas.focus({preventScroll:true});
  drag={id:e.pointerId,resizing,p,original:{...f},recorded:false};frameCanvas.setPointerCapture(e.pointerId);
};
frameCanvas.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const f=selectedFrame(),p=positionOnCanvas(e),o=drag.original,dx=p.x-drag.p.x,dy=p.y-drag.p.y;
  if(!drag.recorded){if(Math.abs(dx)+Math.abs(dy)<.05)return;checkpoint();drag.recorded=true}
  if(drag.resizing)resizeFrame(f,o.w/o.baseW*(1+(dx*o.w+dy*o.h)/(o.w*o.w+o.h*o.h)));
  else{f.x=clamp(o.x+dx,0,session.size.w-f.w);f.y=clamp(o.y+dy,0,session.size.h-f.h)}
  previewEditor();
};
frameCanvas.onlostpointercapture=()=>{drag=null};
frameCanvas.onpointerup=frameCanvas.onpointercancel=e=>{if(drag?.id===e.pointerId){drag=null;frameCanvas.releasePointerCapture(e.pointerId)}};
frameCanvas.onkeydown=e=>{
  const f=selectedFrame();if(!f)return;
  const step=e.shiftKey?1:.1;
  const d={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key];
  if(d){e.preventDefault();checkpoint();f.x=clamp(f.x+d[0],0,session.size.w-f.w);f.y=clamp(f.y+d[1],0,session.size.h-f.h);previewEditor()}
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();$('frameDelete').click()}
};
$('frameApply').onclick=()=>{
  const {c,rec,frames,words}=session;if(frameConflict(c,rec,frames))return;
  const orig=defaultFrames(c,rec);
  const layouts={...rec.frameLayouts};
  if(frames.length===orig.length&&frames.every(f=>untouched(f,orig)))delete layouts[layoutId(rec)];
  else layouts[layoutId(rec)]=structuredClone(frames);
  Object.assign(rec,words,{frameLayouts:layouts});persist();frameDialog.close();sync();
};
