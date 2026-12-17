'use strict';
const fixture=require('./builds-fixture.cjs');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {saved,assemble}=require('../scripts/build.cjs');
const {profile,avatar}=saved();
const repo=(name,more={})=>({name,pushedAt:'2026-01-01T00:00:00Z',language:'Go',languages:{Go:1},...more});
const render=(repositories,through='2026-01-05')=>assemble({...profile,through,login:'Khush-Ojha',repositories},avatar,fixture);

test('profile omits removed sections and respects the optional introduction at every project age',()=>{
  for(const pushedAt of [null,'2026-01-05','2025-12-01','2024-03-01']){
    const files=render([repo('DNS-Resolver',{pushedAt})]);
    const md=files['README.md'];
    assert.doesNotMatch(md,/Pit Wall|Behind the circuit|Project spotlight|assets\/(pit|behind)/i);
    assert.ok(!Object.keys(files).some(f=>/^assets\/(pit|behind)/.test(f)));
    const intro=fixture.intro;
    if(intro){
      const text=require('../scripts/stats.cjs').xml(intro);
      assert.equal(md.split(text).length,2);
      assert.ok(md.includes('<p align="center">'+text+'</p>'));
      assert.ok(md.indexOf(text)<md.indexOf('assets/circuit.svg'));
    }else{
      assert.ok(md.split('<br>')[2].includes('assets/circuit.svg'));
      assert.doesNotMatch(md.split('assets/circuit.svg')[0],/<\/p>/);
    }
  }
});
test('no stale links or empty headings for missing data',()=>{
  const files=render([repo('Other',{pushedAt:null}),repo('Mini-ORM',{isPrivate:true})]);
  assert.doesNotMatch(files['README.md'],/assets\/(pit|highlight)/);
  const one=render([repo('Mini-ORM'),repo('DNS-Resolver',{isArchived:true})]);
  assert.ok(one['assets/highlight-1.svg'].includes('3 Jest tests'));
  assert.ok(!one['assets/highlight-2.svg']);
  assert.match(one['README.md'],/evidence\/README\.md#record-validation/);
});
test('each engineering row shows a topic and a result on both layouts',()=>{
  const pinned=['DNS-Resolver','Load-Balancer','Mini-ORM','Go-Key-Value'];
  const files=assemble({...profile,pinned,repositories:pinned.map(name=>repo(name))},avatar,fixture);
  const cases=[['Cache expiry','3 states verified'],['Routing with one server down','50/50 split'],['Input validation','3/3 tests passed'],['Log recovery','1,000 keys restored']];
  cases.forEach(([topic,result],i)=>{
    for(const suffix of ['','-phone','-still','-phone-still']){
      const svg=files['assets/highlight-'+(i+1)+suffix+'.svg'];
      for(const value of [topic,result])assert.ok(svg.includes('>'+value+'</text>'),value);
    }
  });
});
