'use strict';
let chapterCache;
function featherChapter(image){
  if(chapterCache?.image===image)return chapterCache.canvas;
  const sw=image.naturalWidth,sh=image.naturalHeight,pad=Math.round(sh*.8);
  const canvas=document.createElement('canvas');canvas.width=sw;canvas.height=sh+pad*2;
  const brush=canvas.getContext('2d');
  // Continue the pigments at the actual top and bottom of the painting.
  // Gradually soften the sampled colour as it recedes into the mounting paper.
  for(const lower of [false,true]){
    const wash=document.createElement('canvas');wash.width=176;wash.height=48;
    const wc=wash.getContext('2d'),sample=document.createElement('canvas');
    const sy=lower?sh-2:0;
    for(let i=0;i<wash.height;i++){
      const u=i/(wash.height-1),t=lower?u:1-u;
      sample.width=Math.round(150/(1+20*t*t));sample.height=1;
      const sc=sample.getContext('2d');sc.imageSmoothingQuality='high';
      sc.drawImage(image,0,sy,sw,2,0,0,sample.width,1);
      wc.globalAlpha=(1-t)*(1-t)*(1+2*t);wc.drawImage(sample,0,i,wash.width,1);
    }
    brush.drawImage(wash,0,lower?pad+sh:0,sw,pad);
  }
  brush.drawImage(image,0,pad);
  brush.globalCompositeOperation='destination-in';
  const ends=brush.createLinearGradient(0,0,sw,0);
  ends.addColorStop(0,'transparent');ends.addColorStop(.14,'black');
  ends.addColorStop(.86,'black');ends.addColorStop(1,'transparent');
  brush.fillStyle=ends;brush.fillRect(0,0,sw,canvas.height);
  chapterCache={image,canvas};return canvas;
}

// Horizontal limits cover both pupils and the activity in each full-width painting.
const activityBounds={
  '1A':[.35,.67],'1B':[.32,.71],'1C':[.26,.69],'1D':[.34,.69],
  '2A':[.30,.71],'2B':[.27,.70],'2C':[.30,.68],'2D':[.28,.70],
  '3A':[.27,.75],'3B':[.27,.74],'3C':[.30,.67],'3D':[.27,.72],
  '4A':[.31,.75],'4B':[.31,.64],'4C':[.29,.71],'4D':[.29,.69],
  '5A':[.29,.66],'5B':[.28,.68],'5C':[.24,.72],'5D':[.26,.68],
  '6A':[.32,.69],'6B':[.30,.66],'6C':[.32,.66],'6D':[.30,.57]
};
function paintBoardGround(ctx,paper,opening,image,c,tones){
  const {w,h}=paper,[left,right]=activityBounds[c],sw=image.naturalWidth,sh=image.naturalHeight;
  const scale=Math.min(opening.w*.97/((right-left)*sw),opening.h*.99/sh);
  const dw=sw*scale,dh=sh*scale;
  const x=opening.x+opening.w*.5-(left+right)*dw/2;
  const y=opening.y+(opening.h-dh)*.50;
  // Extend the colour only from the unoccupied outside of this same panorama.
  const quietWidth=sw*.18,backScale=Math.max(w/quietWidth,h/sh);
  ctx.fillStyle=tones.panel;ctx.fillRect(0,0,w,h);
  ctx.save();ctx.globalAlpha=.46;
  ctx.drawImage(image,sw-quietWidth,0,quietWidth,sh,(w-quietWidth*backScale)/2,(h-sh*backScale)*.47,quietWidth*backScale,sh*backScale);
  ctx.restore();
  const painting=featherChapter(image),padding=(painting.height-sh)*scale/2;
  ctx.drawImage(painting,x,y-padding,dw,dh+2*padding);
}
