'use strict';
// Small, single-stroke drawings stay distinct at profile scale.
const icons=new Map([
  ['go','M1 8H7M2 12H5M3 16H7M13 9a5 5 0 1 0 0 6v-3h-3M22 12a3.5 4.5 0 1 0 -7 0a3.5 4.5 0 1 0 7 0'],
  ['typescript','M2 2h20v20H2ZM5 10h7m-3.5 0v9m10-8q-4-3-5 0c-1 3 6 2 5 6q-1 3-5 1'],
  ['python','M6 7V4Q6 1 12 1T18 4V9Q18 12 15 12H9Q5 12 5 17Q1 17 1 12T5 7H12M18 17v3q0 3-6 3t-6-3v-3M19 7Q23 7 23 12T19 17H12M9 4h.5M15 20h-.5'],
  ['http','M2 4h20v16H2ZM2 9h20M5 6.5h.3M8 6.5h.3M7 14h10m-3 -3 3 3 -3 3'],
  ['tcp','M2 8h19l-5 -5M22 16H3l5 5'],
  ['udp','M2 12h3M8 12h3M14 12h8L15 5M22 12l-7 7'],
  ['dns','M9 2h6v6H9ZM2 16h6v6H2ZM16 16h6v6h-6ZM12 8v4H5v4M12 12h7v4'],
  ['git','M12 1l11 11-11 11L1 12ZM8 5l9 9M12 9v8M10 9a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M10 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0'],
  ['docker','M1 13h17q2-4 5-2-1 3-4 3Q17 21 9 21T1 13ZM3 13V9h12v4M6 9V5h6v8M9 13V2h3v4'],
  ['github actions','M1 6a5 5 0 1 0 10 0A5 5 0 0 0 1 6ZM5 4l3 2-3 2ZM6 11v4q0 3 3 3h4M13 18a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M16 18l1.5 1.5 3-3'],
  ['go testing','M12 2l9 4v5q0 7-9 11Q3 18 3 11V6ZM7 12l3 3 6-7'],
  ['jest','M6 2h12m-9 0v7L3 19q-1 3 2 3h14q3 0 2-3L15 9V2M7 13h10M9 17h.3M14 19h.3']
]);
function icon(name){
  return icons.get(name.toLowerCase())||'M8 5l-7 7 7 7M16 5l7 7-7 7';
}
function measure(name,size){
  let units=0;
  for(const ch of name)units+=/[iljtfr. ]/.test(ch)?.34:/[MW@]/.test(ch)?.93:/[A-Z]/.test(ch)?.69:/[^ -~]/.test(ch)?1:.55;
  return Math.ceil(units*size)+25;
}
function grid(skills,phone,{say,detail,ink,muted}){
  const width=phone?372:382,cols=phone?1:2;
  const font=phone?17:15;
  let y=44,body='';
  for(let j=0;j<skills.length;j+=cols){
    let depth=0;
    skills.slice(j,j+cols).forEach(({name,items},i)=>{
      const x=(phone?24:28)+i*400;
      body+=`<path d="M${x} ${y+.5}h${width}" stroke="#202b35"/>`+
        detail(x,y+19,name.toUpperCase(),phone?13:12,muted,'letter-spacing="1.2"');
      let cursor=0,row=0;
      for(const item of items){
        const size=measure(item,font);
        if(cursor&&cursor+size>width){row++;cursor=0}
        const left=x+cursor,top=y+29+row*25;
        const scale=Math.min(1,width/size);
        body+=`<path transform="translate(${left} ${top}) scale(.75)" d="${icon(item)}" fill="none" stroke="#afc9df" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"/>`+
          say(left+24,top+14,item,font*scale,ink,'font-weight="500"');
        cursor+=size+18;
      }
      depth=Math.max(depth,row);
    });
    y+=60+depth*25;
  }
  return {height:y+4,body};
}
module.exports={grid,icon};
