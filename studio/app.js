'use strict';
const $ = id => document.getElementById(id);
const icons = {
  book:'<path d="M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  board:'<rect x="3" y="4" width="18" height="14" rx="2"/><path d="m8 21 4-3 4 3M7 9h10"/>',
  folder:'<path d="M3 7V5h7l2 3h9v11H3z"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/>',
  checkcircle:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  ruler:'<path d="m3 15 12-12 6 6L9 21zM7 11l3 3m0-6 2 2m1-5 3 3"/>',
  type:'<path d="M3 6V4h13v2m-6-2v15m-3 0h6m1-7v-2h8v2m-4-2v10"/>',
  pencil:'<path d="m4 16 12-12q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4"/>',
  image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="8" r="1.4"/><path d="m3 17 5-5 4 4 4-6 5 6"/>',
  print:'<path d="M6 2h9l4 4v16H6zM14 2v6h5M9 13h7m-7 4h5"/>'
};
function icon(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const grades=['一','二','三','四','五','六'];
const classes=grades.flatMap((_,i)=>Array.from(i===0?'ABCDG':'ABCD',s=>(i+1)+s));

const keys=['classTitle','title','subtitle','opening','lesson','group','activity','growth','art'];
const labels=['班名標題','主標題','木牌副標題','第一分區','第二分區','第三分區','第四分區','第五分區','第六分區'];
const priorGradeThemes = [
  {name:'校園初探', motto:'我找到自己的課室，也交到了新朋友。', sections:['開學第一天','課室小發現','我的新朋友','校園尋寶','我學會了','初試身手']},
  {name:'友愛同行', motto:'我聽朋友把話說完，再問他需要甚麼。', sections:['相識時刻','聆聽練習','合作挑戰','善行日記','友誼足印','心意小卡']},
  {name:'自然探索', motto:'我仔細觀察葉脈，把發現和問題記下來。', sections:['校園生態','觀察筆記','小小研究員','種植日誌','四季發現','自然寫生']},
  {name:'閱讀漫遊', motto:'我讀完故事，用自己的話說出看法。', sections:['好書初遇','角色訪談','共讀時光','故事劇場','閱讀足跡','小作家園地']},
  {name:'創意工房', motto:'我把草圖做成模型，再按測試結果改良。', sections:['靈感速寫','設計草圖','分工製作','原型試驗','改良手記','作品發表']},
  {name:'夢想啟航', motto:'我回望六年的足跡，選擇下一步的方向。', sections:['成長剪影','難忘一課','同行夥伴','畢業時光','給未來的我','夢想藍圖']}
];
const gradeThemes=['中國傳統節日','中國傳統玩具','中國傳統建築','舌尖上的非遺','中醫藥','SDGs 永續發展目標'].map(name=>({name}));
const sectionKeys=keys.slice(3);
const growthFocus=['認識節俗','動手探索','觀察空間','記錄手藝','辨物與記錄','從調查到行動'];
function themeFor(c){return gradeThemes[Number(c[0])-1]}
function originalDefaults(c){return {size:'wide',classTitle:c+'班',title:'生活點滴',subtitle:'一起學習・一起成長・一起創造美好的回憶',opening:'開學日',lesson:'課堂學習',group:'小組活動',activity:'多元活動',growth:'我們的成長',art:c+' 佳作欣賞'}}
function defaults(c){
  const theme=themeFor(c),design=classStories[c];
  const result={version:8,size:measuredSizes[c]||'wide',stock:'mixed',frame:design.frame,classTitle:c+'班・'+design.name,title:theme.name,subtitle:design.motto};
  sectionKeys.forEach((key,i)=>result[key]=design.sections[i]);
  if(c==='3B'){result.boardRevision='205x200';result.sceneRevision='courtyard'}
  return Object.assign(result,checkedBoards[c].rec);
}
const uniforms=['夏季校服','冬季校服','夏季運動服','冬季校服','冬季運動服','夏季校服'];
const editions={mixed:'原構圖 · A4＋A5',a5:'全 A5'};
const cache=new Map();
const prefix='school-memory-board-frames-v1.';
function storedSetting(k){return localStorage.getItem(prefix+k) ?? localStorage.getItem('school-memory-board-blank-v1.'+k)}
let active='4B';
try{const c=storedSetting('active');if(classes.includes(c))active=c}catch{}
const requestedBoard=new URLSearchParams(location.search).get('board');
if(classes.includes(requestedBoard))active=requestedBoard;
const previousMottos=['認識新同學・走進新課室・記下我的第一次', '聆聽你的故事・伸出我的手・一起完成小任務', '走到樹下・細看葉脈・把校園的發現畫下來', '翻開一本書・遇見新角色・寫下自己的故事', '畫出構想・動手試驗・把靈感變成作品', '回望六年足跡・感謝同行的人・帶着夢想出發'];
function record(c){
  if(cache.has(c))return cache.get(c);
  const current=defaults(c);
  try{
    const stored=JSON.parse(storedSetting(c)||'{}');
    let previous={};
    if(stored?.version>=2 && stored.version<6){
      const grade=priorGradeThemes[Number(c[0])-1];
      previous={title:grade.name,classTitle:c+'班',subtitle:stored.version===2?previousMottos[Number(c[0])-1]:grade.motto};
      sectionKeys.forEach((key,i)=>previous[key]=grade.sections[i]);
    }else if(stored?.version===6||stored?.version===7){
      const [name,motto,...sections]=priorClassCopy[c];
      previous={title:priorGradeThemes[Number(c[0])-1].name,classTitle:c+'班・'+name,subtitle:motto};
      sectionKeys.forEach((key,i)=>previous[key]=sections[i]);
    }else if(!(stored?.version>=2))previous=originalDefaults(c);
    if(stored?.frameLayouts && typeof stored.frameLayouts==='object')current.frameLayouts=stored.frameLayouts;
    for(const key of keys){
      if(typeof stored?.[key]==='string' && stored[key]!==previous[key])current[key]=stored[key];
    }
    if(c==='3B' && stored.boardRevision==='205x200' && stored.sceneRevision!=='courtyard'){
      const id=layoutId(current),frames=current.frameLayouts?.[id];
      if(Array.isArray(frames)){
        const original=structuredClone(frames);
        for(const f of frames){
          if(!f.custom && f.id==='classTitle'){f.x-=74;f.y-=1.9}
          if(!f.custom && f.id==='subtitle'){f.x-=74;f.y-=2.9}
        }
        current.frameLayouts={...current.frameLayouts,[id+'/platform']:original,[id]:frames};
      }
    }
    const previous3B=c==='3B' && stored.boardRevision!=='205x200';
    if(!previous3B && sizeOptions(c).includes(stored?.size) && (stored.version>=7 || !measuredSizes[c]))current.size=stored.size;
    if(!previous3B && Object.hasOwn(frameStyles,stored?.frame) && (stored.version>=6 || stored.frame!==gradeFrame[Number(c[0])-1]))current.frame=stored.frame;
    if(!previous3B && stored?.version>=5 && Object.hasOwn(editions,stored.stock))current.stock=stored.stock;
  }catch{}
  if(c===gradeWide){
    let revision;
    try{revision=JSON.parse(storedSetting(c)||'{}').gradeLayoutRevision}catch{}
    updateGradeFrameLayout(current,revision);
  }
  cache.set(c,current);return current;
}
function persist(){try{localStorage.setItem(prefix+active,JSON.stringify(record(active)));$('save').innerHTML='<i>'+icon('checkcircle')+'</i> 已儲存在此裝置'}catch{$('save').textContent='僅保留於目前分頁'}}
let openGrade=Number(active[0]);
function classNav(){
  $('grades').replaceChildren();
  grades.forEach((zh,i)=>{
    const n=i+1, section=document.createElement('div');section.className='grade-block';
    const g=document.createElement('button');g.className='grade';g.setAttribute('aria-expanded',openGrade===n);g.innerHTML='<span class="grade-icon">'+n+'</span>'+zh+'年級<small class="grade-theme">'+gradeThemes[i].name+'</small><span class="chev">⌄</span>';
    g.onclick=()=>{openGrade=openGrade===n?0:n;classNav()};section.append(g);
    if(openGrade===n){const group=document.createElement('div');group.className='class-list';classes.filter(c=>+c[0]===n).forEach(c=>{const b=document.createElement('button');b.className='class-btn';b.textContent=c===gradeWide?'小一全級':c;const storyLabel=document.createElement('small');storyLabel.textContent=classStories[c].name;b.append(storyLabel);b.title=boardName(c)+' · '+classStories[c].name;b.setAttribute('aria-pressed',c===active);b.onclick=()=>selectClass(c);group.append(b)});section.append(group)}
    $('grades').append(section)
  });
}
for(const c of classes)$('mobileClass').add(new Option(boardName(c)+' · '+classStories[c].name,c));
function selectClass(c){if(!classes.includes(c))return;active=c;openGrade=+c[0];try{localStorage.setItem(prefix+'active',c)}catch{}sync()}
$('mobileClass').onchange=e=>selectClass(e.target.value);
let previewRevision=0;
async function drawPreview(){
  const revision=++previewRevision;
  const c=active,rec=record(c),mode=rec.size;
  if(!boardPictures.has(illustrationKey(c,rec))){
    $('artStatus').textContent='正在載入壁報板插畫…';
    $('board').style.aspectRatio=sizes[mode].w+' / '+sizes[mode].h;
  }
  try{
    await prepareBoard(c,mode);
    if(revision!==previewRevision)return;
    render($('board'),c,rec,2400);
    $('board').style.aspectRatio='';
    $('artStatus').textContent='';
  }catch{if(revision===previewRevision)$('artStatus').textContent='插畫載入失敗，請重新選擇班別再試。'}
}
function sync(){const rec=record(active);const s=sizes[rec.size];classNav();$('themeName').textContent=themeFor(active).name;$('mobileClass').value=active;$('classHead').textContent=boardName(active);$('widthTag').textContent=s.w+' cm';$('heightTag').textContent=s.h+' cm';$('previewSize').textContent=(active===gradeWide?'指定尺寸':active==='3B'&&rec.size==='m205x200'?'已確認尺寸':measuredSizes[active]===rec.size?'已量度':!measuredSizes[active]?'尺寸待量度':s.name)+'　·　'+s.w+' × '+s.h+' cm';$('board').ariaLabel=boardName(active)+' '+s.w+' × '+s.h+' 厘米壁報板';$('sizes').replaceChildren();
  for(const mode of sizeOptions(active)){const opt=sizes[mode];const b=document.createElement('button');b.className='size-choice';b.innerHTML='<span class="sample '+opt.art+'"></span><span><strong>'+(active===gradeWide?'小一全級指定尺寸':active==='3B'&&mode==='m205x200'?'3B 指定尺寸':active[0]==='1'&&mode==='compact'?(measuredSizes[active]===mode?'本班及小一全級':'小一全級規格'):measuredSizes[active]===mode?'本班實測':opt.name)+'</strong><small>'+opt.w+' × '+opt.h+' cm</small></span>';b.setAttribute('aria-pressed',rec.size===mode);b.onclick=()=>{rec.size=mode;persist();sync()};$('sizes').append(b)}
  $('editionHeading').textContent=boardName(active)+' · '+classStories[active].name;
  $('editionHint').textContent=(active[0]==='6'?'Sustainable Development Goals　·　':'')+uniforms[Number(active[0])-1]+'　·　'+(rec.stock==='mixed'?'整張 A4、A5 張貼位':'整張 A5 張貼位');
  if(active===gradeWide){
    const stock=checkedBoards[active].stock;
    $('frameInfo').textContent=stock.filter(r=>r[2]===29.7).length+' 個橫向 A4 框 · '+stock.filter(r=>r[2]===21).length+' 個橫向 A5 框';
  }else if(active==='3B'&&registered(active,rec)){
    $('frameInfo').textContent='4 個直向 A4 框 · 8 個橫向 A5 框 · 3 個直向 A5 框';
  }else if(usesReferenceLayout(rec)){
    const {counts}=referenceLayout(active,rec.size,rec.stock);
    $('frameInfo').textContent=(counts.A4?counts.A4+' 個 A4 框 · ':'')+counts.A5+' 個 A5 框';
  }else $('frameInfo').textContent='15 個 A5 橫相框 · 6 個 A5 直向佳作框';
  $('mountOptions').hidden=active===gradeWide;
  choiceButtons('stockChoices','stock',editions,rec);
  choiceButtons('frameChoices','frame',frameStyles,rec);
  if(!registered(active,rec))$('previewSize').textContent+='　・　替代版面待核對';
  $('boardPrintStatus').textContent=!checkedBoards[active].measured?'本班板面尺寸待量度，現可下載 A3 校樣。':!registered(active,rec)?'此版面待核對，現可下載 A3 校樣。':'';
  updateEditionLinks(active);
  drawPreview()
}
function choiceButtons(id,field,choices,rec){
  const group=$(id);group.replaceChildren();
  for(const [value,name] of Object.entries(choices)){
    const b=document.createElement('button');b.type='button';b.textContent=name;
    b.setAttribute('aria-pressed',rec[field]===value);
    b.onclick=()=>{rec[field]=value;persist();sync()};group.append(b);
  }
}
function editionName(rec){return (savedFrames(rec)?'自訂題牌版-':'人物保護版-')+(rec.stock==='mixed'?'原構圖-A4及A5':'全A5')+'-'+frameStyles[rec.frame]}
function edit(){const rec=record(active);$('fields').replaceChildren();keys.forEach((k,i)=>{const label=document.createElement('label');label.textContent=i<3?labels[i]:'分區 '+(i-2)+' · '+classStories[active].sections[i-3];const input=document.createElement('input');const custom=savedFrames(rec);if(custom && !custom.some(f=>f.id===(k==='title'?'classTitle':k))){input.disabled=true;label.append('（已刪除）')}input.value=rec[k];input.maxLength=i===2?60:24;input.oninput=()=>{rec[k]=input.value;persist();drawPreview()};label.append(input);$('fields').append(label)});$('editor').showModal()}
$('edit').onclick=edit;$('done').onclick=()=>$('editor').close();$('guide').onclick=()=>$('help').showModal();
$('expand').onclick=async()=>{
  const c=active,rec={...record(c)},s=sizes[rec.size];
  try{
    await prepareBoard(c,rec.size,rec);
    if(c!==active||rec.size!==record(active).size||rec.stock!==record(active).stock)return;
    $('zoomLabel').textContent=boardName(c)+'　'+s.w+' × '+s.h+' cm';
    render($('large'),c,record(c),3200);
    if(!$('zoom').open)$('zoom').showModal();
  }catch{$('artStatus').textContent='插畫載入失敗，請重新選擇班別再試。'}
};
$('export').onclick=()=>{const s=sizes[record(active).size];$('exportInfo').textContent=boardName(active)+'　·　'+s.w+' × '+s.h+' 厘米　·　'+editionName(record(active));$('exportStatus').textContent='';$('output').showModal()};
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}));
const asBlob=(canvas,type,quality)=>new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('圖檔製作失敗')),type,quality));
function pngWithResolution(bytes,dpi){
  const pixelsPerMetre=Math.round(dpi/0.0254);
  const p=new Uint8Array(21),v=new DataView(p.buffer);v.setUint32(0,9);p.set([112,72,89,115],4);v.setUint32(8,pixelsPerMetre);v.setUint32(12,pixelsPerMetre);p[16]=1;
  let crc=0xffffffff;for(const b of p.subarray(4,17)){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}v.setUint32(17,(crc^0xffffffff)>>>0);
  const parts=[bytes.subarray(0,33),p],view=new DataView(bytes.buffer);for(let i=33;i<bytes.length;){const end=i+12+view.getUint32(i);if(String.fromCharCode(...bytes.subarray(i+4,i+8))!=='pHYs')parts.push(bytes.subarray(i,end));i=end}return new Blob(parts,{type:'image/png'})
}
function pdf(jpeg,canvas,s){
  const chunks=[],offsets=[0],enc=new TextEncoder();let offset=0;
  function add(v){const b=typeof v==='string'?enc.encode(v):v;chunks.push(b);offset+=b.length}
  function obj(n,body){offsets[n]=offset;add(n+' 0 obj\n');add(body);add('\nendobj\n')}
  const w=(s.w*72/2.54).toFixed(4),h=(s.h*72/2.54).toFixed(4);
  add('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+w+' '+h+'] /Resources << /XObject << /Art 4 0 R >> >> /Contents 5 0 R >>');
  offsets[4]=offset;add('4 0 obj\n<< /Type /XObject /Subtype /Image /Width '+canvas.width+' /Height '+canvas.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>\nstream\n');add(jpeg);add('\nendstream\nendobj\n');
  const draw='q '+w+' 0 0 '+h+' 0 0 cm /Art Do Q';obj(5,'<< /Length '+draw.length+' >>\nstream\n'+draw+'\nendstream');
  const start=offset;add('xref\n0 6\n0000000000 65535 f \n');for(const n of offsets.slice(1))add(String(n).padStart(10,'0')+' 00000 n \n');add('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');return new Blob(chunks,{type:'application/pdf'})
}
const a3Paper = {w:42,h:29.7};
function renderProof(canvas,c,rec,width){
  const size=sizes[rec.size];
  canvas.width=width;
  canvas.height=Math.round(width*a3Paper.h/a3Paper.w);
  const unit=width/420;
  const ctx=canvas.getContext('2d');
  ctx.scale(unit,unit);
  ctx.fillStyle='white';
  ctx.fillRect(0,0,420,297);
  const art=document.createElement('canvas');
  const boardWidth=Math.min(396,240*size.w/size.h);
  render(art,c,rec,Math.round(boardWidth*unit));
  const boardHeight=boardWidth*size.h/size.w;
  const y=(297-boardHeight)/2;
  ctx.drawImage(art,(420-boardWidth)/2,y,boardWidth,boardHeight);
  art.width=art.height=1;
  ctx.fillStyle='#284a39';
  ctx.font='700 6.2px BoardKai,serif';
  ctx.fillText(boardName(c)+'　·　'+themeFor(c).name+'　·　'+classStories[c].name,12,18);
  ctx.textAlign='right';
  ctx.font='4px BoardKai,serif';
  ctx.fillText('原板 '+size.w+' × '+size.h+' 厘米',408,18);
  ctx.strokeStyle='#d5dbd3';
  ctx.lineWidth=.35;
  ctx.beginPath();ctx.moveTo(12,23);ctx.lineTo(408,23);ctx.stroke();
  ctx.textAlign='left';
  ctx.fillStyle='#506454';
  ctx.fillText('A3 橫向校樣　｜　小'+grades[Number(c[0])-1]+'・'+growthFocus[Number(c[0])-1],12,284);
  ctx.textAlign='right';
  ctx.fillText(rec.stock==='mixed'?'原板淨框　A4 21 × 29.7 cm　｜　A5 14.8 × 21 cm':'原板淨框　A5 14.8 × 21 cm',408,284);
}
$('a3Open').onclick=async()=>{
  $('proofStatus').textContent='';
  $('a3').showModal();
  try{
    const c=active,rec={...record(c)};
    await prepareBoard(c,rec.size,rec);
    if($('a3').open && c===active)renderProof($('proof'),c,rec,1680);
  }catch{$('proofStatus').textContent='未能載入校樣，請重新整理網頁。'}
};
// Local file pages cannot reliably download sibling PDFs with an anchor alone.
function localPrintMaster(c){
  return new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='print-masters/'+c+'.js'+(c==='3B'?'?v=kit':c===gradeWide?'?v=2':'');
    script.onload=()=>{
      try{
        const binary=atob(script.dataset.pdf);
        const bytes=Uint8Array.from(binary,ch=>ch.charCodeAt(0));
        resolve(new Blob([bytes],{type:'application/pdf'}));
      }catch(error){reject(error)}finally{script.remove()}
    };
    script.onerror=()=>{script.remove();reject(new Error('印刷原稿載入失敗'))};
    document.head.append(script);
  });
}
function offerDownload(href,filename){
  const link=document.createElement('a');
  link.href=href;link.download=filename;
  document.body.append(link);link.click();link.remove();
  if(href.startsWith('blob:'))setTimeout(()=>URL.revokeObjectURL(href),60000);
}
async function download(format,isProof=false,status=isProof?$('proofStatus'):$('exportStatus')){
  const c=active,rec={...record(c)},boardSize=sizes[rec.size];
  const paper=isProof?a3Paper:boardSize;
  const dpi=isProof?200:100;
  const buttons=isProof?[$('a3Pdf'),$('a3Png')]:[$('png'),$('print'),$('boardPrint')];
  if(!isProof && (!checkedBoards[c].measured || !registered(c,rec))){
    status.textContent='這是待核對校樣。請先使用 A3 預覽，確認板面尺寸、框款及保護區後才製作印刷檔。';return;
  }
  if(!isProof && !(savedFrames(rec)?!frameConflict(c,rec,savedFrames(rec)):copyFitsArtwork(c,rec))){
    status.textContent='請在文字框編輯器調整重疊的題牌，並核對作品及人物位置。';return;
  }
  const canvas=document.createElement('canvas');
  buttons.forEach(button=>button.disabled=true);
  status.textContent='正在製作檔案…';
  try{
    if(!isProof && format==='pdf' && pristine(c,rec) && !savedFrames(rec)){
      const filename=checkedBoards[c].print;
      const href=location.protocol==='file:'?URL.createObjectURL(await localPrintMaster(c)):'../'+c+'/'+filename+(c===gradeWide?'?v=2':'?v=8');
      offerDownload(href,filename);
      status.textContent='已送出 '+boardName(c)+'印刷 PDF 下載。印刷時請選「實際大小（100%）」。';return;
    }
    await prepareBoard(c,rec.size,rec);
    const width=Math.round(paper.w/2.54*dpi);
    if(isProof)renderProof(canvas,c,rec,width);
    else render(canvas,c,rec,width);
    const source=await asBlob(canvas,format==='pdf'?'image/jpeg':'image/png',.97);
    const data=new Uint8Array(await source.arrayBuffer());
    const out=format==='pdf'?pdf(data,canvas,paper):pngWithResolution(data,dpi);
    const filename=boardName(c)+'壁報板-'+boardSize.w+'x'+boardSize.h+'cm-'+editionName(rec)+(isProof?'-A3預覽':'')+'.'+format;
    offerDownload(URL.createObjectURL(out),filename);
    status.textContent=!isProof && format==='pdf'?'已送出 '+boardName(c)+'印刷 PDF 下載。印刷時請選「實際大小（100%）」。':'檔案已準備好下載。';
  }catch{status.textContent='未能製作檔案，請重新開啟網頁再試。'}
  finally{canvas.width=canvas.height=1;buttons.forEach(button=>button.disabled=false)}
}
$('png').onclick=()=>download('png');
$('print').onclick=()=>download('pdf');
$('boardPrint').onclick=()=>download('pdf',false,$('boardPrintStatus'));
$('a3Png').onclick=()=>download('png',true);
$('a3Pdf').onclick=()=>download('pdf',true);
sync();
