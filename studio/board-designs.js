'use strict';
const boardPictures=new Map(), boardLoads=new Map();
const kaiFontReady=document.fonts.load('16px BoardKai','班級生活點滴');
function illustrationKey(c){return 'theme-'+c}
function loadAsset(key){
  if(boardPictures.has(key))return Promise.resolve(boardPictures.get(key));
  if(boardLoads.has(key))return boardLoads.get(key);
  const task=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    const assetName=['board-3B','unplated-3B'].includes(key)?'court-'+key:key;
    script.src='artwork/'+assetName+'.js'+(assetName.startsWith('court-')?'?v=kit':key.endsWith('-1G')?'?v=2':key.startsWith('board-')?'?v=8':'');
    script.onload=async()=>{
      try{
        const decoded=async src=>{const img=new Image();img.src=src;await img.decode();return img};
        let assets;
        if(script.dataset.image)assets=await decoded(script.dataset.image);
        else{
          assets={object:await decoded(script.dataset.object)};
        }
        boardPictures.set(key,assets);resolve(assets);
      }catch(error){reject(error)}finally{script.remove()}
    };
    script.onerror=()=>{script.remove();reject(new Error('插圖載入失敗'))};
    document.head.append(script);
  }).finally(()=>boardLoads.delete(key));
  boardLoads.set(key,task);return task;
}
function prepareBoard(c,mode,rec=record(c)){
  return Promise.all([kaiFontReady,loadAsset(illustrationKey(c)),loadAsset('theme-stickers'),loadAsset('cartoon-stickers')]);
}
function rounded(ctx,x,y,w,h,r,fill,stroke,line=.09){
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke()}
}
function line(ctx,x1,y1,x2,y2,color,thickness=.1){
  ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=thickness;ctx.stroke();
}
function circle(ctx,x,y,r,fill){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
}
function textFit(ctx,value,cx,cy,w,height,ink,weight=700){
  if(!value)return;
  ctx.save();ctx.translate(cx,cy);ctx.font=weight+' '+height+'px BoardKai,"BiauKai","DFKai-SB",serif';
  const m=ctx.measureText(value),em=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
  const fit=Math.min(1,w/(m.width||1),height/(em||1));ctx.scale(fit,fit);
  ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle=ink;
  ctx.fillText(value,0,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);ctx.restore();
}
function contain(ctx,image,b){
  const s=Math.min(b.w/image.naturalWidth,b.h/image.naturalHeight),w=image.naturalWidth*s,h=image.naturalHeight*s;
  ctx.drawImage(image,b.x+(b.w-w)/2,b.y+(b.h-h)/2,w,h);
}
function header(ctx,b,rec,t,grade,externalQuote){
  const {x,y,w,h}=b,ink=t.ink;
  const classH=Math.min(3.5,h*.20),classW=Math.min(w*.72,Math.max(8,rec.classTitle.length*1.8+2));
  if(collectBox('classTitle',externalQuote?b:box(x,y,w,h*.69))){
    if(!externalQuote)collectBox('subtitle',box(x+w*.08,y+h*.73,w*.84,h*.23));
    return;
  }
  cloudLabel(ctx,b,[paleHeaderTint(t.tab),t.line]);
  textFit(ctx,rec.classTitle,x+w/2,y+h*.17+classH*.32,classW-.9,classH*.75,ink);
  textFit(ctx,rec.title,x+w/2,y+h*(externalQuote?.61:.49),w*.85,Math.min(8.5,h*.43),lighterPlaqueInk(ink));
  if(!externalQuote){
    const ruleY=y+h*.73;line(ctx,x+w*.23,ruleY,x+w*.77,ruleY,grade>=5?'#e4cb9c':t.line,.13);
    textFit(ctx,rec.subtitle,x+w/2,y+h*.805,w*.77,Math.min(3.35,h*.14),ink,500);
  }
}
function drawPhoto(ctx,r,style,t){
  const {x,y,w,h}=r;
  const top=style==='instant'?.37:.65,bottom=style==='instant'?1.0:.62,side=.32;
  rounded(ctx,x-side+.15,y-top+.22,w+2*side,h+top+bottom,.11,'#302c2b35');
  rounded(ctx,x-side,y-top,w+2*side,h+top+bottom,.10,style==='instant'?'#fffdf7':t.film,style==='instant'?'#ccbeaa':t.film,.065);
  if(style==='film'){
    for(let dx=.59;dx<w-.3;dx+=1.4)for(const yy of [y-.44,y+h+.19])rounded(ctx,x+dx,yy,.63,.24,.065,'#efe7d0');
  }else if(style==='cinema'){
    ctx.save();ctx.beginPath();ctx.rect(x-.15,y-.58,w+.3,.43);ctx.clip();
    for(let dx=-1;dx<w;dx+=2.1){ctx.beginPath();ctx.moveTo(x+dx,y-.6);ctx.lineTo(x+dx+.78,y-.6);ctx.lineTo(x+dx+.38,y-.13);ctx.lineTo(x+dx-.4,y-.13);ctx.closePath();ctx.fillStyle='#ead9b3';ctx.fill()}
    ctx.restore();line(ctx,x+.55,y+h+.32,x+w-.55,y+h+.32,'#e6cd9b',.075);
  }else{
    line(ctx,x+w*.28,y+h+.58,x+w*.72,y+h+.58,'#ddd4c5',.06);
  }
  // Stroke outside the opening, then paint the unobstructed ISO A5 face.
  ctx.fillStyle='#b6ad9c';ctx.fillRect(x-.06,y-.06,w+.12,h+.12);
  ctx.fillStyle='#fffefc';ctx.fillRect(x,y,w,h);
}
function drawArt(ctx,r,t){
  const {x,y,w,h}=r;
  rounded(ctx,x-.31+.16,y-.31+.2,w+.62,h+.62,.10,'#372c232e');
  rounded(ctx,x-.31,y-.31,w+.62,h+.62,.08,'#fffbf0',t.line,.10);
  ctx.fillStyle='#fffefc';ctx.fillRect(x,y,w,h);
}
function section(ctx,data,rec,t,grade){
  const {b,label:l,type,n,openings}=data;
  cartoonMount(ctx,b,t,grade,n,openings);
  const title=rec[sectionKeys[n]],colours=sectionColours(grade,n);
  if(type==='gallery' && l.w<10 && l.h>20){
    if(!collectBox(sectionKeys[n],box(l.x+.30,l.y+.38,l.w-.6,l.h-.76)))cloudLabel(ctx,box(l.x+.30,l.y+.38,l.w-.6,l.h-.76),colours,true);
    const chars=Array.from(title),step=Math.min(3.65,l.h*.74/Math.max(chars.length,1));
    chars.forEach((char,i)=>textFit(ctx,char,l.x+l.w/2,l.y+l.h/2+(i-(chars.length-1)/2)*step,l.w*.69,step*.93,t.ink));
  }else{
    const tall=l.h>12,w=Math.min(l.w*.86,Math.max(l.w*.61,Array.from(title).length*3.14+3.4));
    const h=Math.min(tall?7.5:6.6,l.h*.94),x=l.x+(l.w-w)/2;
    const cy=l.y+l.h*(tall?.36:.5);
    if(!collectBox(sectionKeys[n],box(x,cy-h/2,w,h)))cloudLabel(ctx,box(x,cy-h/2,w,h),colours);
    textFit(ctx,title,x+w/2,cy,w*.82,Math.min(h*.53,3.65),t.ink);
    if(tall){
      const sy=cy+h/2+.22,sz=Math.min(l.y+l.h-sy-.12,l.w*.55,8.5);
      sceneSticker(ctx,box(l.x+(l.w-sz)/2,sy,sz,sz),grade,n,t.motif);
    }else{
      const sz=Math.min((l.w-w)/2*.93,l.h*.83,6.4);
      sceneSticker(ctx,box(x+w+.09,cy-sz/2,sz,sz),grade,n,t.motif);
    }
  }
  for(const r of openings){if(n===5)drawArt(ctx,r,t);else drawPhoto(ctx,r,rec.frame,t)}
}
function render(canvas,c,rec,width){
  if(usesReferenceLayout(rec))return renderReference(canvas,c,rec,width);
  const layout=layoutFor(c,rec.size),{w,h}=layout.paper,grade=layout.grade,t=classColours(c);
  canvas.width=width;canvas.height=Math.round(width*h/w);
  const ctx=canvas.getContext('2d'),s=width/w;ctx.scale(s,s);ctx.imageSmoothingQuality='high';
  const scene=boardPictures.get(illustrationKey(c,rec));
  paintBoardGround(ctx,layout.paper,layout.figure,scene,c,t);
  layout.sections.forEach(slot=>section(ctx,slot,rec,t,grade));
  header(ctx,layout.header,rec,t,grade,!!layout.quote);
  if(layout.quote){
    const q=layout.quote;
    collectBox('subtitle',box(q.x+q.w*.25,q.y+q.h*.36,q.w*.72,q.h*.4));
    themeSticker(ctx,box(q.x+.8,q.y+.9,q.w*.23,q.h-1.8),grade,t.motif);
    const x=q.x+q.w*.61;
    line(ctx,x-q.w*.18,q.y+q.h*.32,x+q.w*.18,q.y+q.h*.32,'#ddc18b',.13);
    textFit(ctx,rec.subtitle,x,q.y+q.h*.56,q.w*.73,3.4,classStories[c].original?'#fff6dc':t.ink,500);
  }
}


// Alternative layouts use pale title plaques. Lift the existing dark ink slightly.
function lighterPlaqueInk(ink){
  const rgb=ink.match(/^#([0-9a-f]{6})$/i);
  if(!rgb)return ink;
  const values=rgb[1].match(/../g).map(channel=>Math.round(parseInt(channel,16)*.88+255*.12));
  return 'rgb('+values.join(',')+')';
}

function paleHeaderTint(colour){
  const hex=colour.match(/^#([0-9a-f]{6})$/i);
  if(!hex)return colour;
  const rgb=hex[1].match(/../g).map(channel=>Math.round(parseInt(channel,16)*.80+255*.20));
  return 'rgb('+rgb.join(',')+')';
}
