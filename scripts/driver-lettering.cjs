'use strict';
// Original, upright lettering for the fixed role. The cap height is 24 units.
// Keep user-supplied copy in native type, including the SVG's accessible title.
const {xml}=require('./stats.cjs');
const bowl='M15.3 13.6Q15.3 8.5 10 8.5H7Q1.8 8.5 1.8 13.6V17.4Q1.8 22.5 7 22.5H10Q15.3 22.5 15.3 17.4Z';
const glyphs={
  G:[21,'M19.1 7.7Q19.1 1.8 12.7 1.8H8.2Q1.9 1.8 1.9 8.3V15.7Q1.9 22.2 8.2 22.2H12.7Q19.1 22.2 19.1 15.7V13H11.2'],
  ' ':[6,''],
  B:[19,'M1.8 24V1.8H11.6Q16.4 1.8 16.4 6.3V7.2Q16.4 11.5 11.6 11.5H2M11 11.5Q17.3 11.5 17.3 16.4V17.6Q17.3 22.2 12 22.2H2'],
  D:[20.6,'M1.8 24V1.8H10.7Q18.7 1.8 18.7 9.6V14.4Q18.7 22.2 10.7 22.2H2'],
  F:[17.5,'M1.8 24V1.8H17.5M2 12.2H15.5'],
  S:[19.6,'M17.3 7Q17.3 1.6 11.2 1.6H7.8Q2.1 1.6 2.1 6.2V6.9Q2.1 10.4 6.8 11L12.8 11.9Q17.8 12.6 17.8 16.8V17.6Q17.8 22.4 11.6 22.4H8Q1.8 22.4 1.8 16.8'],
  a:[16.7,'M2.5 11.8Q2.5 8.5 7.5 8.5H9.7Q14.9 8.5 14.9 12.8V24M14.9 15H6Q1.8 15 1.8 18.5V19Q1.8 22.5 6.2 22.5H9Q14.9 22.5 14.9 18.4'],
  c:[16.5,'M14.7 13.5Q14.7 8.5 9.5 8.5H7.3Q1.8 8.5 1.8 13.8V17.2Q1.8 22.5 7.3 22.5H9.5Q14.7 22.5 14.7 17.6'],
  d:[17.1,bowl+'M15.3 0V24'],
  e:[16.9,'M14.8 19Q14.3 22.5 9.5 22.5H7Q1.8 22.5 1.8 17.2V13.8Q1.8 8.5 7.2 8.5H9.7Q15.1 8.5 15.1 13.9V15.2H2'],
  k:[16.8,'M1.8 0V24M2 17.3 13.3 7.9M7.6 12.9 15.2 23.1'],
  l:[3.6,'M1.8 0V24'],
  n:[16.9,'M1.8 7V24M1.8 14.2Q1.8 8.5 7.6 8.5H9.9Q15.1 8.5 15.1 13.7V24'],
  o:[17.1,bowl],
  p:[17.1,bowl+'M1.8 7V30'],
  r:[11.8,'M1.8 7V24M1.8 15Q1.8 8.6 8 8.6H11.5'],
  t:[11.8,'M0 8.6H11.2M3.5 2.6V18Q3.5 22.3 8.1 22.3H11.8'],
  u:[16.9,'M15.1 7V24M15.1 16.8Q15.1 22.5 9.3 22.5H7Q1.8 22.5 1.8 17.3V7'],
  v:[18.5,'M1.8 7.4 8.1 22.2H10.4L16.7 7.4'],
  '-':[11,'M0 14.7H11'],
  '&':[22,'M21 23 6.1 9.6Q4 7.7 4 5.6Q4 1.5 8.6 1.5H10.7Q15.1 1.5 15.1 5.7Q15.1 9 10.3 10.8L6 12.5Q1.8 14.1 1.8 17.5Q1.8 22.5 8.2 22.5H10.3Q18.7 22.5 18.7 11.2']
};
const role='Go Backend Developer';
function lettering(label,x,y,maxWidth,scale){
  let advance=0;
  const paths=[...label].map(c=>{
    const [w,d]=glyphs[c];
    const shift=advance;
    advance+=(w+3.45);
    return d?`<path transform="translate(${shift.toFixed(2)} 0)" d="${d}"${label.startsWith('Go ')&&shift<42?' stroke="#b6dbf4"':''}/>`:'';
  }).join('');
  const k=Math.min(scale,maxWidth/(advance-3.45));
  return `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="#edf1f6" stroke-linejoin="round" stroke-width="3.5" aria-label="${xml(label)}">${paths}</g>`;
}
function roleMark(x,phone){
  const cut=role.lastIndexOf(' ');
  if(phone)return lettering(role.slice(0,cut),x,47,244,.91)+lettering(role.slice(cut+1),x,77,244,.91);
  return lettering(role,x,52,550,1.18);
}
module.exports={role,roleMark};
