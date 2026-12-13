'use strict';
const lap=20;
// The last and first cubics meet at the same point and share a tangent.
const start=[248,469];
const legs=[
  [360,469,490,469,591,469],
  [649,469,664,460,708,422],
  [758,379,800,342,868,282],
  [897,256,920,232,895,201],
  [874,175,839,190,807,208],
  [786,220,760,234,735,247],
  [687,272,642,240,669,195],
  [688,164,712,149,696,117],
  [681,87,648,92,609,98],
  [526,111,461,122,396,133],
  [348,141,336,153,317,190],
  [299,225,279,231,240,219],
  [224,214,208,210,191,205],
  [132,188,93,209,93,253],
  [93,290,116,305,155,315],
  [172,319,188,324,205,329],
  [243,340,251,372,224,394],
  [205,410,175,419,186,446],
  [195,468,214,469,248,469],
];
const d='M'+start.join(' ')+legs.map(a=>'C'+a.join(' ')).join('')+'Z';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const mix=(a,b,t)=>a+(b-a)*t;
const wrap=(v,m)=>((v%m)+m)%m;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
function sampleTrack(){
  const p=[{x:start[0],y:start[1],s:0}];
  for(const [ax,ay,bx,by,x,y] of legs){
    const from=p.at(-1);
    for(let j=1;j<=400;j++){
      const t=j/400,r=1-t;
      const cubic=(o,a,b,c)=>r*r*r*o+3*r*r*t*a+3*r*t*t*b+t*t*t*c;
      const point={x:cubic(from.x,ax,bx,x),y:cubic(from.y,ay,by,y)};
      point.s=p.at(-1).s+distance(p.at(-1),point);
      p.push(point);
    }
  }
  // Uniform spatial samples keep the physics independent of the Bezier control points.
  const L=p.at(-1).s, N=Math.round(L);
  let j=1;
  return Array.from({length:N},(_,i)=>{
    const s=i*L/N;
    while(p[j].s<s) j++;
    const a=p[j-1], b=p[j],t=(s-a.s)/(b.s-a.s);
    return {x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),s};
  });
}
const road=sampleTrack(), N=road.length;
const at=(pts,i)=>pts[wrap(i,N)];
function turn(pts,i,r){
  const a=at(pts,i-r),b=at(pts,i),c=at(pts,i+r);
  return 2*((b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x))/(distance(a,b)*distance(b,c)*distance(a,c));
}
function tangent(pts,i,r){
  const a=at(pts,i-r),b=at(pts,i+r);
  return Math.atan2(b.y-a.y,b.x-a.x);
}
function smooth(pts,sd) {
  const r=sd*3;
  const weights=Array.from({length:2*r+1},(_,i)=>Math.exp(-.5*((i-r)/sd)**2));
  const sum=weights.reduce((a,b)=>a+b,0);
  return pts.map((_,i)=>weights.reduce((a,b,j)=>a+b*at(pts,i+j-r),0)/sum);
}
const bends=smooth(road.map((_,i)=>turn(road,i,13)),13);
road.forEach((p,i)=>{p.turn=bends[i];p.angle=tangent(road,i,3)});
// Start wide, take the inside kerb, unwind the steering on exit.
const offsets=smooth(bends.map((k,i)=>4.3*Math.tanh(105*(k-.6*at(bends,i+71)-.6*at(bends,i-71)))),16);
const line=road.map((p,i)=>({x:p.x-Math.sin(p.angle)*offsets[i],y:p.y+Math.cos(p.angle)*offsets[i]}));
const bendSpeed=line.map((_,i)=>Math.sqrt(146/Math.max(.00295,Math.abs(turn(line,i,14)))));
const speed=smooth(bendSpeed,6);
// v^2 = u^2 + 2as. Work backwards from each braking point and forwards on exit.
for(let j=0;j<3;j++){
  for(let i=N-1;i>=0;i--) speed[i]=Math.min(speed[i],Math.sqrt(at(speed,i+1)**2+2*179*distance(line[i],at(line,i+1))));
  for(let i=0;i<N;i++) speed[i]=Math.min(speed[i],Math.sqrt(at(speed,i-1)**2+2*92*distance(line[i],at(line,i-1))));
}
let duration=0,prev=0;
const clock=line.map((p,i)=>{
  const time=duration;
  const a=tangent(line,i,6)*180/Math.PI;
  const angle=prev+wrap(a-prev+180,360)-180;
  prev=angle;
  duration+=distance(p,at(line,i+1))*2/(speed[i]+at(speed,i+1));
  return {...p,angle,time};
});
const winding=Math.round(prev/360)*360;
const finish={...clock[0],time:duration,angle:clock[0].angle+winding};
const offset=.063;
function pose(i,seconds,cars) {
  const u=seconds/lap+offset-i/cars.length;
  const time=wrap(u,1)*duration;
  let l=0,r=N;
  while(l+1<r){const m=(l+r)>>1;if(clock[m].time>time)r=m;else l=m;}
  const a=clock[l],b=clock[r]||finish, t=(time-a.time)/(b.time-a.time);
  const x=mix(a.x,b.x,t),y=mix(a.y,b.y,t);
  const angle=mix(a.angle,b.angle,t)+winding*Math.floor(u);
  const h=29,w=cars[i].w;
  const lx=clamp(x,w/2+15,985-w/2);
  const ly=y-55;
  return {x,y,angle,lx,ly,w,h,velocity:speed[l]*duration/lap,metre:l};
}

module.exports={lap,pose,line,N};
