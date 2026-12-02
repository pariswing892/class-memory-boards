'use strict';
function referenceFrame(ctx,r,stock,style,t,colour){
  const {x,y,w,h}=r;
  rounded(ctx,x-.10,y-.09,w+.37,h+.42,.10,'#463b3438');
  rounded(ctx,x-.27,y-.27,w+.54,h+.54,.10,style==='instant'?colour:t.film,t.line,.075);
  if(style==='film'){
    for(let k=.48;k<w-.3;k+=1.13){
      ctx.fillStyle='#e7d7b1';ctx.fillRect(x+k,y-.15,.46,.10);ctx.fillRect(x+k,y+h+.05,.46,.10);
    }
  }else if(style==='cinema'){
    for(let k=.17;k<w-.55;k+=1.36){
      ctx.beginPath();ctx.moveTo(x+k+.14,y-.18);ctx.lineTo(x+k+.71,y-.18);
      ctx.lineTo(x+k+.53,y);ctx.lineTo(x+k,y);ctx.closePath();ctx.fillStyle='#f4deb2';ctx.fill();
    }
  }
  if(style==='instant'){
    for(const xx of [x+w*.22,x+w*.78]){
      rounded(ctx,xx-.34,y-.86,.68,.75,.17,'#d79b50','#925c35',.075);
      line(ctx,xx-.19,y-.64,xx+.18,y-.66,'#ffe0a0',.09);
    }
  }
  ctx.fillStyle='#fffefb';ctx.fillRect(x,y,w,h);
  // These small guides disappear below the physical sheet once it is mounted.
  textFit(ctx,stock,x+w/2,y+h/2,3,.93,'#b9b1a4',500);
}
function referenceSection(ctx,sec,rec,layout,t,design){
  const {dst:b,plan,n}=sec,grade=layout.grade,title=rec[sectionKeys[n]];
  const ink=t.ink;
  const colours=sectionColours(grade,n),l=plan.label;
  cartoonMount(ctx,b,t,grade,n,plan.openings);
  if(plan.kind==='side'){
    const chars=Array.from(title),w=Math.min(l.w,8.2),h=l.h*.83;
    const tag=box(l.x+(l.w-w)/2,l.y+(l.h-h)*.20,w,h);
    if(!collectBox(sectionKeys[n],tag))cloudLabel(ctx,tag,colours,true);
    const step=Math.min(2.85,(h*.77)/Math.max(chars.length,1));
    chars.forEach((v,i)=>textFit(ctx,v,tag.x+w/2,tag.y+h/2+(i-(chars.length-1)/2)*step,w*.71,step*.96,ink));
    const sy=tag.y+h+.12,sz=Math.min(l.w*.85,b.y+b.h-.75-sy);
    sceneSticker(ctx,box(l.x+(l.w-sz)/2,sy,sz,sz),grade,n,t.motif);
  }else{
    const clear=Math.min(...plan.openings.map(o=>o.y))-b.y-.65;
    const h=Math.min(clear,Math.max(3.65,Math.min(7.6,b.h*.25)));
    const w=Math.min(b.w*.73,Math.max(b.w*.51,Array.from(title || design.sections[n]).length*Math.min(3.55,h*.48)+4.3));
    const cx=b.x+b.w*.50;
    const y=b.y+.22+Math.max(0,(clear-h)*.36);
    if(!collectBox(sectionKeys[n],box(cx-w/2,y,w,h)))cloudLabel(ctx,box(cx-w/2,y,w,h),colours);
    textFit(ctx,title,cx,y+h*.51,w*.82,Math.min(h*.54,4.5),ink);
    const sideSpace=(b.w-w)/2;
    const sz=Math.min(sideSpace*.89,clear*.94,7.8),sx=n%2===0?cx+w/2+.14:cx-w/2-sz-.14;
    sceneSticker(ctx,box(sx,y+(h-sz)/2,sz,sz),grade,n,t.motif);
    const starX=n%2===0?cx-w/2-sideSpace*.41:cx+w/2+sideSpace*.41;
    if(grade===4)bookmark(ctx,starX,b.y+.57,Math.min(2.45,sideSpace*.42),Math.min(clear*.87,h*.9),colours[1]);
    else twinkle(ctx,starX,y+h*.51,Math.min(2.6,h*.48,sideSpace*.44));
  }
  plan.openings.forEach((o,i)=>referenceFrame(ctx,o,plan.stock,rec.frame,t,cloudColours[(n+i)%6][1]));
}

function titleCartouche(ctx,layout,tones){
  const {key,base,ux,uy}=layout;
  const [classBox,titleBox,quote]=lettering[key].boxes;
  const left=Math.min(classBox[0]-classBox[2]/2,titleBox[0]-titleBox[2]/2);
  const right=Math.max(classBox[0]+classBox[2]/2,titleBox[0]+titleBox[2]/2);
  const top=Math.min(classBox[1]-classBox[3]/2,titleBox[1]-titleBox[3]/2);
  const bottom=Math.max(classBox[1]+classBox[3]/2,titleBox[1]+titleBox[3]/2);
  const x=base.x+(left-12)*ux,y=base.y+(top-9)*uy,w=(right-left+24)*ux,h=(bottom-top+17)*uy;
  const palette=[paleHeaderTint(tones.tab),tones.line];
  if(!collectBox('classTitle',box(x,y-.12,w,h+.24)))cloudLabel(ctx,box(x,y-.12,w,h+.24),palette);
  const [qx,qy,qw,qh]=quote;
  if(!collectBox('subtitle',box(base.x+(qx-qw/2-8)*ux,base.y+(qy-qh*.65)*uy,(qw+16)*ux,qh*1.35*uy)))rounded(ctx,base.x+(qx-qw/2-8)*ux,base.y+(qy-qh*.65)*uy,(qw+16)*ux,qh*1.35*uy,qh*.5*uy,'#fff7e9ee',tones.line,.105);
}
function renderReference(canvas,c,rec,width){
  const layout=referenceLayout(c,rec.size,rec.stock),{base,unit,ux,uy,paper,key}=layout,g=layout.grade-1;
  const hero=boardPictures.get(illustrationKey(c,rec));
  if(!hero)throw Error('插圖未就緒');
  canvas.width=width;canvas.height=Math.round(width*paper.h/paper.w);
  const ctx=canvas.getContext('2d');ctx.scale(width/paper.w,width/paper.w);ctx.imageSmoothingQuality='high';
  const design=classStories[c],tones=classColours(c);
  paintBoardGround(ctx,paper,layout.scene,hero,c,tones);
  for(const s of layout.sections){
    referenceSection(ctx,s,rec,layout,tones,design);
  }
  titleCartouche(ctx,layout,tones);
  lettering[key].boxes.slice(0,3).forEach(([x,y,w,h],n)=>{
    textFit(ctx,rec[keys[n]],base.x+ux*x,base.y+uy*y,ux*w,unit*h,n===1?lighterPlaqueInk(tones.ink):tones.ink,n===2?500:700);
  });
}
