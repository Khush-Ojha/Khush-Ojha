'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {scene,pose,period}=require('../scripts/circuit.cjs');
const {saved,portrait,sky}=require('../scripts/build.cjs');
const {createPanels}=require('../scripts/panels.cjs');
const grid=['Go','Python','TypeScript','HTML','JavaScript'].map(name=>({name,pct:'20%'}));
test('brake lights respond to the three approaches per lap',()=>{
  const samples=Array.from({length:881},(_,i)=>pose(i*period/880,0,grid));
  assert.equal(samples.filter((p,i)=>i>0&&p.braking>.5&&samples[i-1].braking<=.5).length,6);
  assert.ok(samples.some(p=>p.braking>.99)&&samples.some(p=>p.braking===0));
  assert.ok(samples.every(p=>p.thrust>0&&p.thrust<1.2));
});
test('a new push lights only its matching language and never adds a car',()=>{
  const {profile,avatar}=saved();
  const build=language=>createPanels({...profile,repositories:[
    {name:'AnExample',pushedAt:'2026-02-01',languages:{Go:60,Python:30},language,stars:0},
    {name:'Older',pushedAt:'2026-01-01',languages:{Go:10},language:'Go',stars:0}
  ]},portrait(avatar),sky).hero(false,0,false);
  const s=build('Python');
  assert.equal((s.match(/id="activeLanguage"/g)||[]).length,1);
  assert.ok(s.indexOf('id="activeLanguage"')>s.indexOf('id="car1"'));
  assert.ok(!build('Rust').includes('id="activeLanguage"'));
});
test('one-shot rail illumination and three external gates on both sizes',()=>{
  for(const phone of [true,false]){
    const svg=scene(grid,phone,0,true,'Go');
    assert.equal((svg.match(/id="sector[123]"/g)||[]).length,3);
    assert.equal((svg.match(/id="wake\d"/g)||[]).length,5);
    const sweeps=svg.match(/<animate attributeName="stroke-dashoffset"[^>]+>/g);
    assert.ok(sweeps.length>0&&sweeps.every(s=>s.includes('fill="freeze"')&&!s.includes('repeatCount')));
    assert.ok(!scene(grid,phone,0,false,'Go').includes('<animate'));
    const ids=[...svg.matchAll(/ id="([^"]*)"/g)].map(m=>m[1]);
    assert.equal(ids.length,new Set(ids).size);
    for(const [,id] of svg.matchAll(/(?:xlink:href="#|url\(#)([\w-]+)/g))assert.ok(ids.includes(id),id);
  }
});
test('the Pit Wall key follows the repository language and disappears with missing activity',()=>{
  const {profile,avatar}=saved();
  for(const language of ['Go','Other']){
    for(const pushedAt of [null,profile.through]){
      const data={...profile,repositories:[{name:'API',pushedAt,language,languages:{Go:1}}]};
      const panels=createPanels(data,portrait(avatar),sky);
      for(const phone of [false,true]){
        const svg=panels.hero(phone,0,false);
        const visible=language==='Go'&&!!pushedAt;
        assert.equal(svg.includes('Pit Wall · Go'),visible);
        assert.equal(svg.includes('id="activeLanguage"'),visible);
      }
    }
  }
});
test('compacted motion tracks stay within a tenth of a pixel of the original car path',()=>{
  const svg=scene(grid,false,0,true,'Go');
  for(let i=0;i<grid.length;i++){
    const tag=svg.split(`id="car${i}"`)[1].match(/<animateTransform [^>]+>/)[0];
    const coords=tag.match(/values="([^"]+)"/)[1].split(';').map(pair=>pair.split(' ').map(Number));
    const times=tag.match(/keyTimes="([^"]+)"/)?.[1].split(';').map(Number)??coords.map((_,j)=>j/(coords.length-1));
    for(let j=0;j<880;j++){
      const t=j/880,p=pose(t*period,i,grid),a=times.findLastIndex(s=>s<=t);
      const f=(t-times[a])/(times[a+1]-times[a]);
      for(const [k,v] of [p.x,p.y].entries()){
        assert.ok(Math.abs(coords[a][k]*(1-f)+coords[a+1][k]*f-v)<.1);
      }
    }
  }
});
