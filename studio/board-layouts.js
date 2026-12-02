'use strict';
// All locations, including the white mounting openings, are in physical centimetres.
const A5_PHOTO={w:21,h:14.8}, A5_ART={w:14.8,h:21};
const frameStyles={instant:'拍立得',cinema:'電影畫格',film:'菲林'};
const gradeFrame=['instant','instant','film','cinema','film','cinema'];
const gradeColours=[
 {bg:'#fff1bf',wash:'#ffd47b',ink:'#66411f',accent:'#238479',panel:'#fff8d8',tab:'#ffdf8b',line:'#c8944e',film:'#415959'},
 {bg:'#f9e4dc',wash:'#efbfc0',ink:'#793c4d',accent:'#aa576b',panel:'#fff6ec',tab:'#f1c8cc',line:'#cb969a',film:'#654551'},
 {bg:'#e9edda',wash:'#b7c6a1',ink:'#314d37',accent:'#537657',panel:'#f7f5e5',tab:'#d0dcb8',line:'#8c9a72',film:'#3a4a3d'},
 {bg:'#eee3cf',wash:'#bfb1bf',ink:'#44314f',accent:'#705370',panel:'#fff7e5',tab:'#e8d8cf',line:'#ad977c',film:'#45394c'},
 {bg:'#2a6368',wash:'#183d48',ink:'#244549',accent:'#ae4d2d',panel:'#f9eed3',tab:'#ecc092',line:'#a9936e',film:'#213e43'},
 {bg:'#27435f',wash:'#587c99',ink:'#233f5a',accent:'#916e36',panel:'#f1efdf',tab:'#dfdac6',line:'#ac9c7b',film:'#263648'}
];
const box=(x,y,w,h)=>({x,y,w,h});
const opening=(x,y,paper)=>box(x,y,paper.w,paper.h);
function triplet(n,b,type){
  const {x,y,w,h}=b;
  let label,photos;
  if(type==='folio'){
    const left=x+1.15,right=x+w-1.15-21,top=y+1.18,bottom=y+h-1.4-14.8;
    label=box(left,top,21,14.8);
    photos=[[right,top],[left,bottom],[right,bottom]];
  }else if(type==='column'){
    label=box(x+.65,y+.9,w-1.3,4.25);
    const first=y+5.6+(h-5.6-49.6)/2+.7;
    photos=[0,1,2].map(i=>[x+(w-21)/2,first+i*16.95]);
  }else{
    const margin=w<68?.51:1.45;
    const gap=(w-2*margin-63)/2;
    const photoY=y+h-14.8-1.12;
    label=box(x+1.1,y+.13,w-2.2,photoY-y-.92);
    photos=[0,1,2].map(i=>[x+margin+i*(21+gap),photoY]);
  }
  return {n,b,type,label,openings:photos.map(([x,y])=>opening(x,y,A5_PHOTO))};
}
function gallery(b,cols,side=false){
  const {x,y,w,h}=b,rows=6/cols;
  const gapX=cols===6?1.1:1.55,gapY=cols===2?.97:1.35;
  const gw=cols*14.8+(cols-1)*gapX,gh=rows*21+(rows-1)*gapY;
  const gx=side?x+w-gw-1.45:x+(w-gw)/2;
  const gy=side?y+(h-gh)/2:y+h-gh-Math.max(.95,(h-gh)*.19);
  const label=side?box(x+1.1,y+1.0,gx-x-2.6,h-2):box(x+1.2,y+.4,w-2.4,gy-y-1.26);
  const openings=Array.from({length:6},(_,i)=>opening(gx+(i%cols)*(14.8+gapX),gy+Math.floor(i/cols)*(21+gapY),A5_ART));
  return {n:5,b,type:'gallery',label,openings};
}
function layoutFor(c,mode){
  const grade=Number(c[0]),wide=mode==='wide',paper=sizes[mode];
  const layout={grade,paper,sections:[],header:null,figure:null,quote:null};
  const add=(n,b,type)=>layout.sections.push(triplet(n,b,type));
  const art=(b,cols,side)=>layout.sections.push(gallery(b,cols,side));
  // Two folios can share a column while the full-height illustrated leaf stays open.
  if(wide && [1,3,4].includes(grade)){
    const lanes=grade===1?['hero','pair','column','pair','gallery']:
      grade===3?['gallery','pair','hero','pair','column']:['pair','column','hero','pair','gallery'];
    let x=1,n=0;
    for(const lane of lanes){
      const w={hero:41.9,pair:47.4,column:23.5,gallery:34}[lane];
      if(lane==='hero'){
        layout.header=box(x+.2,3,w-.4,21.5);
        layout.figure=box(x,25.7,w,44.4);
      }else if(lane==='gallery')art(box(x,1.3,w,70.4),2);
      else if(lane==='column')add(n++,box(x,1.3,w,70.4),'column');
      else for(let row=0;row<2;row++)add(n++,box(x,1.3+row*35.65,w,34.7),'folio');
      x+=w+.73;
    }
  }else if(wide && grade===6){
    layout.header=box(1.3,1,49,26.4);layout.figure=box(50.5,.5,46.6,27.7);
    art(box(98.8,1,99.0,27.1),6);
    const col=65.55;
    for(let i=0;i<3;i++)add(i,box(.55+66.16*i,29.35,col,20.8),'strip');
    add(3,box(.55,51.0,col,20.82),'strip');add(4,box(132.87,51.0,col,20.82),'strip');
    layout.quote=box(67.15,51.0,64.75,20.82);
  }else if(wide){
    const order=grade===2?['gallery',0,1,'hero',2,3,4]:['hero',0,1,2,3,4,'gallery'];
    let x=1;
    for(const item of order){
      const w=item==='gallery'?34.2:item==='hero'?40.2:23.46;
      if(item==='gallery')art(box(x,1.3,w,70.4),2);
      else if(item==='hero'){
        layout.header=box(x+.15,5.2,w-.3,25.1);layout.figure=box(x-.15,32,w+.3,34.3);
      }else add(item,box(x,1.3,w,70.4),'column');
      x+=w+.85;
    }
  }else{
    // Four horizontal strips, one upright strip and a 3-by-2 portfolio
    // leave a continuous illustrated corner on the deeper board.
    const mirror=[2,3,6].includes(grade);
    const X=(x,w)=>mirror?paper.w-x-w:x;
    const make=(x,y,w,h)=>box(X(x,w),y,w,h);
    const sceneBelow=[2,5].includes(grade);
    const gy=sceneBelow?.95:37.7;
    art(make(.95,gy,55.2,46.15),3,true);
    layout.figure=make(1.3,sceneBelow?48.1:.8,54.4,35.7);
    layout.header=make(57.3,sceneBelow?60.9:1.6,27.3,22.6);
    add(sceneBelow?4:0,make(57.2,sceneBelow?1.1:25.3,27.5,58.35),'column');
    for(let i=0;i<4;i++)add(sceneBelow?i:i+1,make(85.7,.95+20.85*i,69.35,20.42),'strip');
  }
  return layout;
}
