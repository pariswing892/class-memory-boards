'use strict';
const cloudColours=[
  ['#fff1ae','#db9c38'],['#ffd9dc','#d77d92'],['#d6f1cd','#74a76e'],
  ['#d3f1ff','#70afce'],['#eadbfa','#a187bd'],['#ffdfca','#c18b65']
];
// Sage and ink-blue bookcloth link each class activity to the reading room.
const readingTabs=[['#eaf0dd','#839877'],['#eee2cc','#af906c'],['#e0eaf0','#7892a1'],
  ['#f3e4d7','#b18c79'],['#e5ebdb','#83967a'],['#e7e5f0','#92869d']];
function sectionColours(grade,n){return grade===4?readingTabs[n]:cloudColours[n]}
function bookmark(ctx,x,y,w,h,shade){
  ctx.save();ctx.beginPath();ctx.moveTo(x-w/2,y);ctx.lineTo(x+w/2,y);
  ctx.lineTo(x+w/2,y+h);ctx.lineTo(x,y+h*.76);ctx.lineTo(x-w/2,y+h);ctx.closePath();
  ctx.fillStyle=shade;ctx.fill();ctx.strokeStyle='#695c4c';ctx.lineWidth=.11;ctx.stroke();
  line(ctx,x-w*.27,y+.11,x-w*.27,y+h*.70,'#fffcdf',.08);ctx.restore();
}
function cloudPath(ctx,x,y,w,h){
  // Successive rounded lobes give even a short title a recognisable silhouette.
  const p=(a,b)=>[x+w*a,y+h*b];
  const curve=(a,b,c,d,e,f)=>ctx.bezierCurveTo(...p(a,b),...p(c,d),...p(e,f));
  ctx.beginPath();ctx.moveTo(...p(.09,.73));
  curve(-.018,.74,-.025,.43,.062,.39);
  curve(.046,.21,.109,.098,.18,.16);
  curve(.208,-.009,.30,-.005,.35,.10);
  curve(.397,-.045,.487,-.006,.519,.095);
  curve(.58,-.046,.665,.002,.694,.12);
  curve(.759,.004,.84,.075,.854,.222);
  curve(.935,.134,.984,.29,.952,.396);
  curve(1.036,.467,1.008,.722,.933,.735);
  curve(.946,.897,.873,.995,.804,.889);
  curve(.758,1.021,.674,.993,.633,.91);
  curve(.572,1.035,.497,.988,.459,.922);
  curve(.392,1.026,.312,.988,.279,.909);
  curve(.196,1.01,.133,.916,.134,.829);
  curve(.105,.841,.085,.799,.09,.73);
  ctx.closePath();
}
function cloudLabel(ctx,b,colours,vertical=false){
  if(vertical){
    ctx.save();ctx.translate(b.x+b.w/2,b.y+b.h/2);ctx.rotate(-Math.PI/2);
    cloudLabel(ctx,box(-b.h/2,-b.w/2,b.h,b.w),colours);ctx.restore();return;
  }
  const {x,y,w,h}=b,stroke=Math.max(.085,Math.min(.38,h*.039)),[tint,ink]=colours;
  ctx.save();ctx.lineJoin='round';
  cloudPath(ctx,x+.16,y+Math.min(.46,h*.075),w,h);ctx.fillStyle='#563d3745';ctx.fill();
  cloudPath(ctx,x,y,w,h);ctx.strokeStyle='#fffaf2';ctx.lineWidth=stroke*2.7;ctx.stroke();
  const fill=ctx.createLinearGradient(x,y,x,y+h);
  fill.addColorStop(0,'#fffefb');fill.addColorStop(.37,'#fffdf9');fill.addColorStop(1,tint);
  ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=stroke;ctx.strokeStyle=ink;ctx.stroke();
  const inset=Math.min(h*.074,w*.045);
  cloudPath(ctx,x+inset,y+inset,w-2*inset,h-2*inset);
  ctx.strokeStyle=ink;ctx.globalAlpha=.76;ctx.lineWidth=stroke*.53;
  ctx.setLineDash([stroke*2.2,stroke*1.65]);ctx.stroke();ctx.restore();
}
function paintedLeaf(ctx,x,y,length,angle,colour){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-length*.4,-length*.65,0,-length);
  ctx.quadraticCurveTo(length*.42,-length*.53,0,0);ctx.fillStyle=colour;ctx.fill();
  ctx.lineWidth=length*.059;ctx.strokeStyle='#477341';ctx.stroke();
  line(ctx,0,-length*.08,0,-length*.70,'#e1eba6',length*.052);ctx.restore();
}
function floweringVine(ctx,x,y,span,mirror,flower){
  ctx.save();ctx.translate(x,y);ctx.scale(mirror,1);
  ctx.strokeStyle='#577944';ctx.lineWidth=span*.029;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(span*.25,-span*.2,-span*.05,-span*.5,span*.30,-span*.97);ctx.stroke();
  for(let i=0;i<6;i++){
    const u=i/6,l=span*(.29-.12*u),yy=-span*(.09+u*.86);
    paintedLeaf(ctx,span*(.07+u*u*.20),yy,l,i%2?-.72:.90,i%2?'#85bd61':'#a8cf6b');
  }
  if(flower){
    const fx=span*.27,fy=-span*.20,r=span*.085;
    for(let i=0;i<5;i++){
      const a=i*Math.PI*2/5;
      circle(ctx,fx+Math.cos(a)*r,fy+Math.sin(a)*r,r*.83,'#bd7d61');
      circle(ctx,fx+Math.cos(a)*r,fy+Math.sin(a)*r-.04,r*.68,flower);
    }
    circle(ctx,fx,fy,r*.65,'#e4a23a');circle(ctx,fx-.04,fy-.05,r*.36,'#ffdd62');
  }
  ctx.restore();
}
function cartoonMount(ctx,b,t,grade,n,openings){
  const x=b.x+.29,y=b.y+.25,w=b.w-.62,h=b.h-.66;
  const reading=grade===4;
  const r=reading?Math.min(w*.095,h*.15,3.2):Math.min(w*.14,h*.24,5.2);
  const outline=(dx,dy,inset)=>{
    const xx=x+dx+inset,yy=y+dy+inset,ww=w-2*inset,hh=h-2*inset;
    ctx.beginPath();ctx.moveTo(xx+r,yy+.04);
    ctx.bezierCurveTo(xx+ww*.36,yy+.18,xx+ww*.65,yy-.12,xx+ww-r,yy+.1);
    ctx.quadraticCurveTo(xx+ww,yy+.18,xx+ww,yy+r);
    ctx.bezierCurveTo(xx+ww-.15,yy+hh*.51,xx+ww+.12,yy+hh*.74,xx+ww-.08,yy+hh-r*.63);
    ctx.quadraticCurveTo(xx+ww-.18,yy+hh,xx+ww-r*.72,yy+hh);
    ctx.bezierCurveTo(xx+ww*.63,yy+hh-.18,xx+ww*.31,yy+hh+.08,xx+r*.72,yy+hh-.03);
    ctx.quadraticCurveTo(xx,yy+hh,xx,yy+hh-r*.66);ctx.lineTo(xx,yy+r);
    ctx.quadraticCurveTo(xx,yy+.10,xx+r,yy+.04);ctx.closePath();
  };
  ctx.save();ctx.lineJoin='round';outline(.14,.22,0);ctx.fillStyle='#71452980';ctx.fill();
  outline(0,0,0);ctx.fillStyle=reading?'#b7b6a0':'#ebb46d';ctx.fill();ctx.lineWidth=.25;ctx.strokeStyle=reading?'#655e55':'#885431';ctx.stroke();
  outline(0,-.04,.24);ctx.lineWidth=.17;ctx.strokeStyle='#ffe3ad';ctx.stroke();
  const face=ctx.createLinearGradient(x,y,x+w*.20,y+h);face.addColorStop(0,'#fff9e6');face.addColorStop(.64,'#fff9e9');face.addColorStop(1,t.panel);
  outline(0,0,.68);ctx.fillStyle=face;ctx.fill();ctx.lineWidth=.105;ctx.strokeStyle='#c79358';ctx.stroke();
  // Anchor the larger illustrated corner on the side with the most exposed paper.
  const leftRoom=Math.min(...openings.filter(o=>o.y+o.h>b.y+b.h*.50).map(o=>o.x-b.x));
  const rightRoom=Math.min(...openings.filter(o=>o.y+o.h>b.y+b.h*.50).map(o=>b.x+b.w-o.x-o.w));
  const right=rightRoom>leftRoom+.7 || (Math.abs(rightRoom-leftRoom)<.7 && n%2===1);
  const span=Math.min(h*.35,w*.26,9.2),side=right?-1:1;
  floweringVine(ctx,right?x+w-.32:x+.32,y+h-.39,span*1.15,side,null);
  const sz=Math.min(h*.26,w*.20,7.2);
  themeSticker(ctx,box(right?x+w-sz:x,y+h-sz,sz,sz),grade,t.motif);
  ctx.save();ctx.translate(right?x+.52:x+w-.52,y+.47);ctx.scale(-side,-1);
  if(!reading)floweringVine(ctx,0,0,span*.70,1,null);ctx.restore();
  ctx.restore();
}
function themeSticker(ctx,b,grade,motif){
  const size=Math.min(b.w,b.h);
  if(size<1)return;
  ctx.drawImage(boardPictures.get('theme-stickers'),motif*256,(grade-1)*256,256,256,
    b.x+(b.w-size)/2,b.y+(b.h-size)/2,size,size);
}
function sceneSticker(ctx,b,grade,n,motif){
  if(n%2===0){themeSticker(ctx,b,grade,motif);return}
  const index=[3,6,7][Math.floor(n/2)],size=Math.min(b.w,b.h);
  if(size<1)return;
  ctx.drawImage(boardPictures.get('cartoon-stickers'),index%4*256,Math.floor(index/4)*256,256,256,
    b.x+(b.w-size)/2,b.y+(b.h-size)/2,size,size);
}

function twinkle(ctx,x,y,size){
  ctx.save();ctx.translate(x,y);ctx.rotate(-.19);
  ctx.beginPath();ctx.moveTo(0,-size*.52);
  for(let i=1;i<10;i++){
    const a=-Math.PI/2+i*Math.PI/5,r=i%2?size*.28:size*.52;
    ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);
  }
  ctx.closePath();ctx.lineJoin='round';ctx.lineWidth=size*.105;ctx.strokeStyle='#fffbed';ctx.stroke();
  ctx.fillStyle='#ffcf50';ctx.fill();ctx.lineWidth=size*.048;ctx.strokeStyle='#ce8740';ctx.stroke();
  ctx.restore();
}
