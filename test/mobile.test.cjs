'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {saved,portrait,sky}=require('../scripts/build.cjs');
const {createPanels}=require('../scripts/panels.cjs');
const {labelFor,pose,drift,period}=require('../scripts/circuit.cjs');
const {profile,avatar}=saved();
const {hero,languages,dimensions}=createPanels(profile,portrait(avatar),sky);
test('mobile SVG carries a leader, name and share for every car, even without animation',()=>{
  for(const live of [false,true]){
    const svg=hero(true,0,live);
    const groups=svg.split(/<g id="label\d">/).slice(1);
    assert.equal(groups.length,languages.length);
    for(const [i,g] of groups.entries()){
      assert.ok(g.includes('>'+labelFor(languages[i].name)+'</text>'));
      assert.ok(g.includes('>'+languages[i].pct+'</text>'));
      assert.match(g,/<path d="M[^"]+L[^"]+"/);
      assert.ok(g.includes('<g opacity="1">'));
      assert.equal(g.includes('<animateTransform'),live);
    }
  }
});
test('one to five two-line labels clear the phone edges, moon, cars and each other over both laps',()=>{
  const d=dimensions(true);
  for(let count=1;count<=5;count++){
    const entries=Array.from({length:count},()=>({name:'TypeScript',pct:'99.9%'}));
    for(let j=0;j<1760;j++){
      const t=j*period/1760,m=drift(t),cars=entries.map((_,i)=>pose(t,i,entries,true));
      for(const p of cars){
        if(p.clearance<.05)continue;
        const x=d.x+d.k*(m.x+m.k*p.lx),y=d.y+d.k*(m.y+m.k*p.ly);
        const half=d.k*m.k*p.width/2;
        assert.ok(x-half>4&&x+half<d.w-4&&y>51&&y<d.h-22,'inside frame at '+t);
        const gap=(x,y)=>Math.hypot(Math.max(0,Math.abs(x-p.lx)-p.width/2),Math.max(0,Math.abs(y-p.ly)-32));
        assert.ok(gap(0,0)>52,'moon at '+t);
        for(const q of cars){
          assert.ok(gap(q.x,q.y)>q.scale*32,'car at '+t);
          if(p===q||q.clearance<.05)continue;
          assert.ok(Math.abs(p.lx-q.lx)>(p.width+q.width)/2+9||Math.abs(p.ly-q.ly)>70,'labels at '+t);
        }
      }
    }
  }
});
test('the foreground rail follows exactly the same curve as the full circuit throughout the loop',()=>{
  for(const phone of [true,false]){
    const svg=hero(phone,0,true);
    const paths=[...svg.matchAll(/<path id="(?:far|near)"[^>]+><animate attributeName="d" values="([^"]+)" keyTimes="([^"]+)"/g)];
    assert.equal(paths.length,2);
    assert.equal(paths[0][2],paths[1][2]);
    const full=paths[0][1].split(';');
    paths[1][1].split(';').forEach((path,i)=>assert.ok(full[i].startsWith(path)));
  }
});
