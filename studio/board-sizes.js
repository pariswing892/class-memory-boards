'use strict';
const sizes={
 m205x200:{w:205,h:200,name:'3B 指定尺寸',art:'compact'},
 wide:{w:199,h:73,name:'長橫版',art:'wide'},
 compact:{w:156,h:85,name:'標準橫版',art:'compact'},
 m225:{w:225,h:98,name:'實測板面',art:'wide'},
 m316:{w:316,h:98,name:'實測板面',art:'wide'},
 m147:{w:147,h:86,name:'實測板面',art:'compact'},
 m174:{w:174,h:72.5,name:'實測板面',art:'wide'},
 m116:{w:116,h:86,name:'實測板面',art:'compact'},
 m190:{w:190,h:87,name:'實測板面',art:'compact'},
 m224:{w:224,h:72,name:'實測板面',art:'wide'}
};
const measuredSizes={
 '3B':'m205x200',
 '3D':'m225','6C':'m225','4C':'m316','4D':'m316','5C':'m316','5B':'m316','6D':'m316',
 '3C':'wide','5D':'wide','1D':'wide','3A':'m147','2D':'m174','1A':'m116','1C':'compact',
 '1B':'m190','2C':'m224'
};
function sizeOptions(c){if(c===gradeWide)return ['compact'];return [...new Set([measuredSizes[c],'wide','compact'].filter(Boolean))]}
function usesReferenceLayout(rec){return rec.stock==='mixed'||!['wide','compact'].includes(rec.size)}
