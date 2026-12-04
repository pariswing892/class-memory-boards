const phaseFour = {"names": {"1A": "四時佳節・樂遊中國", "1B": "四時佳節・節日有味", "1C": "四時佳節・巧手傳情", "1D": "四時佳節・情暖萬家", "2A": "七巧板拼趣", "2B": "陀螺轉轉樂", "2C": "紙鳶乘風", "2D": "空竹飛旋", "3A": "四合院尋中軸", "3B": "土樓圍一圈", "3C": "圍村門樓", "3D": "園林借景", "4A": "茶樓點心", "4B": "蛋撻出爐", "4C": "菠蘿包酥香", "4D": "港式奶茶", "5A": "本草園觀葉", "5B": "百子櫃尋陳皮", "5C": "菊花入圖譜", "5D": "戥秤小學堂", "6A": "SDG 6 惜水校園", "6B": "SDG 12 物盡其用", "6C": "SDG 14 守護海洋", "6D": "SDG 15 生物多樣性"}, "places": {"1A": "中國傳統節日文化村", "1B": "中國傳統節日美食街", "1C": "中國傳統節日手作工坊", "1D": "中國傳統節日故事小鎮", "2A": "七巧板校園", "2B": "校園石磚廣場", "2C": "山麓放鳶草地", "2D": "傳統玩具庭院", "3A": "四合院中軸", "3B": "土樓環形院落", "3C": "香港圍村青磚街", "3D": "中式園林", "4A": "港式傳統茶樓", "4B": "港式餅店工場", "4C": "菠蘿包麵包店", "4D": "港式茶餐廳", "5A": "中草藥植物園", "5B": "百子櫃中藥房", "5C": "本草書房", "5D": "中藥秤藥工作區", "6A": "校園雨水花園", "6B": "校園物資共享市集", "6C": "香港岩岸潮池", "6D": "濕地生物觀察站"}, "colors": {"1A": ["713738", "8d4a36", "ebbd79"], "1B": ["385950", "88543a", "edc78d"], "1C": ["6b3f53", "9a6141", "f2ce99"], "1D": ["70363a", "794931", "dbac70"], "2B": ["794732", "85553d", "e3bb84"], "2C": ["294e58", "83613c", "dec18b"], "2D": ["654739", "764d37", "deb67c"], "3A": ["633b34", "754433", "d6ac7d"], "3B": ["674b38", "75503a", "dfc093"], "3C": ["304a53", "65757a", "ced7c8"], "4A": ["345d50", "775644", "c5d3b2"], "4B": ["6a463a", "916448", "e4c69e"], "4D": ["2c5552", "557d6c", "e0c29b"], "5A": ["325841", "675b3e", "c6b885"], "5B": ["593f33", "76503c", "d3ab64"], "5C": ["3c5052", "775942", "d9c18d"], "5D": ["5a4535", "6d4e36", "deb66d"], "6A": ["2a5660", "58756a", "c3cdb3"], "6B": ["395b48", "796650", "cec19e"], "6C": ["2a5058", "82765f", "d3c9a8"]}};
for (const k of Object.keys(phaseFour.names)) classStories[k].name=phaseFour.names[k];
function updateEditionLinks(c){
  const nav=document.getElementById('proofLinks');
  const label=document.createElement('strong');
  label.textContent=boardName(c)+'原稿審閱檔案';
  nav.replaceChildren(label);
  const links=[['完整壁報',checkedBoards[c].print],['無框場景',c+'-無字無框場景.jpg'],['新舊對照',c+'-上版與新版比較.jpg'],['貼滿作品',c+'-B-貼滿模擬作品.jpg'],['人物及道具',c+'-C-保護區.jpg'],['紙張尺寸',c+'-D-張貼淨位尺寸.jpg'],['本班 A3 冊',c+'-空白題牌A3審閱冊.pdf']];
  const squareFiles=checkedBoards[c].files;
  const fileKeys=['print_pdf','full_scene','comparison','filled_mockup','safety_diagram','paper_diagram','class_a3'];
  for(let [i,[text,filename]] of links.entries()){
    if(squareFiles)filename=squareFiles[fileKeys[i]];
    if(c===gradeWide && text==='本班 A3 冊'){text='全級 A3 冊';filename='小一全級-A3審閱冊.pdf'}
    const a=document.createElement('a');a.textContent=text;a.href='../'+c+'/'+filename+(c==='3B'?'?v=kit':c===gradeWide?'?v=2':'');a.target='_blank';a.rel='noopener';nav.append(a);
  }
  const report=document.createElement('a');report.textContent='全校空白題牌總覽';report.href='../全校壁報及小一全級板-3B院落版-A3總覽.pdf?v=kit';report.target='_blank';report.rel='noopener';nav.append(report);
}
const basePrepare=prepareBoard,baseRender=render,baseMount=cartoonMount,baseSticker=sceneSticker;
let paintingClass='';
prepareBoard=async function(c,mode,rec=record(c)){
  const ornaments=(!registered(c,rec)&&phaseFour.colors[c])?Array.from({length:6},(_,i)=>loadAsset('orn-'+c+'-'+i)):[];
  await Promise.all([basePrepare(c,mode,rec),...ornaments]);
};
render=function(cv,c,rec,width){
  const previous=paintingClass;paintingClass=c;
  try {return baseRender(cv,c,rec,width)} finally {paintingClass=previous}
};
cartoonMount=function(ctx,b,t,grade,n,openings){
  const palette=phaseFour.colors[paintingClass];
  if(!palette)return baseMount(ctx,b,t,grade,n,openings);
  const [ink,rim,trim]=palette.map(v=>'#'+v);
  const {x,y,w,h}=b,r=Math.min(grade===1?2.3:1.05,w*.06,h*.09);
  rounded(ctx,x+.55,y+.67,w-1.10,h-1.12,r,null,ink,.68);
  rounded(ctx,x+.46,y+.46,w-1.12,h-1.12,r,null,rim,.52);
  rounded(ctx,x+.41,y+.37,w-1.05,h-1.07,r,null,trim,.17);
  for(const dx of [x+1.3,x+w-1.3])for(const dy of [y+1.25,y+h-1.25])circle(ctx,dx,dy,.28,trim);
};
sceneSticker=function(ctx,b,grade,n,motif){
  const raw=boardPictures.get('orn-'+paintingClass+'-'+n);
  if(raw&&b.w>0&&b.h>0)return contain(ctx,raw,b);
  return baseSticker(ctx,b,grade,n,motif);
};
