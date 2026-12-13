'use strict';
const {lap,period}=require('./circuit.cjs');
const tau=Math.PI*2,n=x=>+x.toFixed(2);
function animator(time,live){
  function anim(kind,values,duration) {
    const transform=kind!=='opacity';
    const el=transform?'animateTransform':'animate';
    return `<${el} attributeName="${transform?'transform':'opacity'}"${transform?' type="'+kind+'"':''} values="${values.join(';')}" dur="${duration}s" repeatCount="indefinite"/>`;
  }
  function sample(kind,fn,body,count=40,duration=lap,values=null) {
    const val=fn(time);
    const prop=kind==='opacity'?`opacity="${val}"`:`transform="${kind}(${val})"`;
    if(!live)return kind==='opacity'&&Number(val)===0?'':`<g ${prop}>${body}</g>`;
    const v=values||Array.from({length:count+1},(_,i)=>fn(i*duration/count));
    const motion=v.every(x=>x===val)?'':anim(kind,v,duration);
    return `<g ${prop}>${motion}${body}</g>`;
  }
  return sample;
}
function shootingStar(sample,x,y,dx,dy,T,origin,len){
  // Hold for one translation keyframe while the meteor is invisible at the loop seam.
  const u=t=>Math.max(0,Math.min(1,((t/T+origin)%1-1/80)*T/len));
  const angle=n(Math.atan2(dy,dx)*360/tau);
  const body=`<g transform="rotate(${angle})"><path d="M-76 0 0 -.68V.68Z" fill="url(#beam)"/><circle r="5.2" fill="url(#spark)"/><circle r=".94" fill="#f5f8ff"/></g>`;
  return sample('opacity',t=>n(u(t)>=1?0:.89*Math.sin(Math.PI*u(t))**1.7),
    sample('translate',t=>n(x+dx*u(t))+' '+n(y+dy*u(t)),body,80,T),240,T);
}
const stars=[
  [147,121,.61],[823,294,.64],[597,486,.53],[95,253,.35],[167,323,.38],
  [270,75,.38],[832,432,.45],[505,94,.31],[711,514,.47],[357,492,.34],
  [942,374,.49],[96,334,.27],[559,240,.32],[115,57,.43],[298,342,.28]
];
function distantLight(sample){
  const n=x=>+x.toFixed(3);
  return stars.map(([x,y,a],i)=>{
    const size=i<3?14:7, period=[5,10,20][i%3];
    return sample('opacity',z=>n(a*(.5+.5*Math.sin(z/period*tau+i*8.19))**3),
       `<circle cx="${x}" cy="${y}" r="${size}" fill="url(#spark)"/>`,48,period);
  }).join('')+
    shootingStar(sample,705,149,202,-92,20,.05,2.08)+
    shootingStar(sample,161,402,151,70,20,.5,1.6);
}

const lights=(t,live)=>distantLight(animator(((t%period)+period)%period,live));
module.exports={lights};
