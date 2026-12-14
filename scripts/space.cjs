'use strict';
// Separate depth planes have a common loop length but different parallax.
function dust(w,h,seed,live=false) {
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const bright=h>280;
  return [0,1,2].map(plane=>{
    const count=Math.round(w*h/(bright?[4400,8300,25400]:[4500,9800,27000])[plane]);
    const travel=([3,9,18][plane])*w/840;
    const moves=Array.from({length:25},(_,i)=>{
      const a=i*Math.PI/12;
      return (Math.sin(a)*travel).toFixed(2)+' '+(Math.sin(a*2)*travel*.37).toFixed(2);
    });
    const motion=live?`<animateTransform attributeName="transform" type="translate" values="${moves.join(';')}" repeatCount="indefinite" dur="80s"/>`:'';
    let points='';
    for(let i=0;i<count;i++){
      const x=Math.floor(rng()*w),y=Math.floor(5+rng()*(h-10)),r=.35+.19*plane+.28*rng();
      const o=(.15+.42*rng())*(bright?1:.62);
      if(!bright&&x<w*.68&&rng()<.75)continue;
      points+=`<circle cx="${x}" cy="${y}" r="${r.toFixed(2)}" opacity="${o.toFixed(2)}"/>`;
      if(plane===2&&i%7===2)points+=`<path d="M${x-4} ${y}h8m-4 -4v8" stroke="#d8ecff" opacity=".32" stroke-width=".46"/>`;
    }
    return `<g fill="#deeeff">${motion}${points}</g>`;
  }).join('');
}
function ticks(x,y,n=3){
  return `<g transform="translate(${x+3} ${y-10}) skewX(-22)" fill="#c2d9f1">${Array.from({length:n},(_,i)=>`<rect x="${i*6}" width="3.8" height="10" opacity="${1-i*.26}"/>`).join('')}</g>`;
}
function ruler(x,y,end){
  return `<path d="M${x} ${y}H${end}" stroke="#26313c"/>
  <path d="M${end-15} ${y-2.5}v5m5 -5v5m5 -5v5m5 -5v5" stroke="#8298af" stroke-width=".8"/>`;
}
module.exports={dust,ticks,ruler};
