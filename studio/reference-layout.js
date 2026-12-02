'use strict';
// Artist's coordinates on the 1000-unit proof. The first rectangle follows the
// original section. The second covers the former small photo cells only.
const referencePlates = {
 wide1:[
  [312,10,529,165,323,72,521,153],[533,10,753,165,544,72,744,153],[756,10,979,165,767,72,968,153],
  [312,166,529,319,323,226,521,308],[533,166,753,319,544,226,744,308],[756,166,980,333,767,217,967,321]],
 wide2:[
  [31,18,304,129,46,57,294,121],[29,130,304,237,42,165,293,229],[29,238,304,352,43,274,293,341],
  [699,18,974,129,712,57,960,121],[697,130,977,237,710,165,964,228],[697,238,977,357,710,268,963,349]],
 wide3:[
  [505,1,736,173,510,53,730,157],[740,1,994,173,749,53,909,157],[24,180,255,356,32,230,249,336],
  [259,180,487,356,267,230,482,336],[492,180,731,356,500,230,721,336],[735,178,994,356,744,219,987,342]],
 wide4:[
  [20,201,256,347,31,245,250,331],[264,199,491,347,274,245,483,331],[526,15,743,159,537,63,733,147],
  [749,14,982,162,759,62,970,147],[517,174,740,339,525,227,729,317],[747,165,981,341,757,210,971,324]],
 wide5:[
  [6,150,169,342,14,194,163,331],[172,150,334,342,178,194,325,331],[336,150,496,342,341,194,490,331],
  [498,150,658,342,502,194,653,331],[660,150,818,342,666,194,813,331],[820,150,992,340,826,191,988,322]],
 wide6:[
  [4,32,184,178,9,70,179,155],[813,32,997,178,818,70,991,155],[16,194,245,347,23,238,239,329],
  [248,194,480,347,257,238,474,329],[485,194,723,347,493,238,716,329],[729,187,984,351,739,224,977,336]],
 compact1:[
  [15,182,335,338,27,232,325,325],[342,182,660,338,352,232,650,325],[667,182,986,338,678,232,976,325],
  [15,341,335,512,27,389,325,492],[342,341,660,512,352,389,650,492],[667,341,986,518,678,386,976,506]],
 compact2:[
  [30,182,490,300,53,221,471,290],[505,182,968,300,526,221,948,290],[30,300,490,416,53,337,471,405],
  [505,300,968,416,526,337,948,405],[30,416,490,534,53,450,471,522],[505,416,968,534,516,450,950,522]],
 compact3:[
  [35,162,500,284,79,195,490,276],[508,162,986,284,555,195,967,276],[35,286,501,405,80,318,490,398],
  [508,286,986,405,555,318,967,398],[35,408,501,536,80,441,490,523],[503,408,988,536,516,441,967,523]],
 compact4:[
  [33,147,475,274,50,188,461,265],[33,274,475,395,50,308,461,386],[33,395,475,517,50,430,461,507],
  [519,147,969,274,534,188,950,265],[519,274,969,395,534,308,950,386],[519,395,969,517,529,431,950,507]],
 compact5:[
  [12,212,334,354,21,255,325,343],[342,212,664,354,353,255,655,343],[670,212,989,354,680,255,980,343],
  [12,373,336,536,22,417,326,521],[342,373,664,536,351,417,655,521],[671,373,989,536,686,414,980,523]],
 compact6:[
  [364,17,673,175,378,63,660,162],[679,17,986,175,691,63,972,162],[364,180,673,335,378,227,660,322],
  [679,180,986,335,691,227,972,322],[364,340,673,501,378,386,660,486],[679,340,986,501,697,383,965,488]]
};
const referenceScenes={
 wide:[[0,137,309,364],[306,146,698,364],[19,0,306,179],[222,0,499,187],[477,0,1000,146],[445,0,810,196]],
 compact:[[0,0,420,183],[501,0,1000,183],[24,0,425,164],[0,0,390,144],[320,0,786,186],[0,189,357,516]]
};
const proofHeights={wide:[364,364,364,375,365,365],compact:[546,546,546,546,546,546]};
const referencePaper={A4:[29.7,21],A5:[21,14.8]};
const referenceTones=['#fff4d9','#fff1e7','#f5f0d9','#fff1d9','#fff1d7','#faf1db'];
const referenceInk=['#794b26','#7c3a51','#3e5439','#493953','#345454','#2b4462'];
function referenceLayout(c,size,stock='mixed'){
  const p=sizes[size],mode=p.art,g=Number(c[0])-1,key=mode+c[0],height=proofHeights[mode][g];
  const unit=Math.min(p.w/1000,p.h/height);
  // Only the paper architecture follows the aspect ratio. The character art is
  // placed separately with uniform scaling and all openings are fitted in cm.
  const adaptive=size!==mode,ux=adaptive?p.w/1000:unit,uy=adaptive?p.h/height:unit;
  const left=(p.w-ux*1000)/2,top=(p.h-uy*height)/2;
  const rect=(x1,y1,x2,y2)=>box(left+ux*x1,top+uy*y1,(x2-x1)*ux,(y2-y1)*uy);
  const sections=referencePlates[key].map((v,n)=>{
    const src=rect(...v.slice(0,4)),dst={...src};
    // Redistribute a few centimetres down the right-hand column of the shorter
    // proofs. Its three sections keep the same order and the same outer limits.
    let row=-1,bounds;
    if(mode==='compact' && g===1){row=[1,3,5].indexOf(n);bounds=[182,289,394,537]}
    if(mode==='compact' && g===2){row=[1,3,5].indexOf(n);bounds=[162,278,395,536]}
    if(mode==='compact' && g===3){row=[3,4,5].indexOf(n);bounds=[147,264,377,519]}
    if(row>=0){dst.y=top+bounds[row]*uy;dst.h=(bounds[row+1]-bounds[row])*uy}
    const my=y=>dst.y+(y-v[1])/(v[3]-v[1])*dst.h;
    const clean=box(left+v[4]*ux,my(v[5]),(v[6]-v[4])*ux,my(v[7])-my(v[5]));
    const marker=lettering[key].boxes[3+n];
    return {n,src,dst,clean,originalLabel:{x:left+ux*marker[0],y:my(marker[1])}};
  });
  for(const sec of sections){
    // Give the first photo collection and the final portfolio a larger mount
    // wherever it fits. Every other collection is sized for whole A5 sheets.
    sec.plan=stock==='mixed'&&(sec.n===classStories[c].feature||sec.n===5)?fitReferencePaper(sec,'A4'):null;
    if(!sec.plan)sec.plan=fitReferencePaper(sec,'A5');
    if(!sec.plan)throw Error('紙位不足 '+key+' '+sec.n);
  }
  if(stock==='mixed'&&!sections.some(s=>s.plan.stock==='A4')){
    for(const sec of [...sections].reverse()){
      const larger=fitReferencePaper(sec,'A4');if(larger){sec.plan=larger;break}
    }
  }
  const counts={A4:0,A5:0};
  sections.forEach(s=>counts[s.plan.stock]+=s.plan.openings.length);
  return {key,mode,grade:g+1,paper:p,unit,ux,uy,base:rect(0,0,1000,height),scene:rect(...referenceScenes[mode][g]),sections,counts};
}
function fitReferencePaper(sec,stock){
  const {dst:b,originalLabel:l,n}=sec;
  const margin=.42,gap=.82, max=n===5?6:3;
  const modes=['original','top','side'];let best=null;
  for(const kind of modes){
    const labelH=kind==='original'?Math.max(3.15,l.y-b.y+1.47):3.30;
    const side=Math.min(14,Math.max(5,b.w*.18));
    const field=kind==='side'?box(b.x+side+.65,b.y+margin,b.w-side-1.22,b.h-2*margin):
      box(b.x+.58,b.y+labelH+.25,b.w-1.16,b.h-labelH-.25-margin);
    let label;
    if(kind==='side')label=box(b.x+.36,b.y+b.h*.12,side-.43,b.h*.76);
    else if(kind==='original')label=box(b.x+.65,l.y-1.35,b.w-1.3,2.70);
    else label=box(b.x+.65,b.y+.32,b.w-1.3,2.70);
    for(const portrait of [false,true]){
      const dimensions=referencePaper[stock],w=dimensions[portrait?1:0],h=dimensions[portrait?0:1];
      const cols=Math.floor((field.w+gap)/(w+gap)),rows=Math.floor((field.h+gap)/(h+gap));
      const count=Math.min(max,cols*rows);
      if(cols<1||rows<1||count<1)continue;
      const score=count*1.1+(kind==='original'?1.45:kind==='top'?.85:0)+(portrait===(n===5)?.23:0);
      if(best && best.score>=score)continue;
      const usedCols=Math.min(cols,count),usedRows=Math.ceil(count/usedCols);
      const y=field.y+(field.h-usedRows*h-(usedRows-1)*gap)/2;
      const openings=[];
      for(let r=0;r<usedRows;r++){
        const inRow=Math.min(usedCols,count-openings.length);
        const x=field.x+(field.w-inRow*w-(inRow-1)*gap)/2;
        for(let col=0;col<inRow;col++)openings.push(box(x+col*(w+gap),y+r*(h+gap),w,h));
      }
      best={stock,kind,label,openings,score};
    }
  }
  return best;
}
