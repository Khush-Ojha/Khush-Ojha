'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {saved,assemble}=require('../scripts/build.cjs');
const {profile,avatar}=saved();
const repo=(name,more={})=>({name,pushedAt:'2026-01-01T00:00:00Z',language:'Go',languages:{Go:1},...more});
const render=repositories=>assemble({...profile,login:'Khush-Ojha',repositories},avatar);

test('pit follows the latest eligible push independently of pins',()=>{
  const recent=repo('New-API',{pushedAt:'2026-01-03T00:00:00Z',language:'TypeScript'});
  const files=render([repo('DNS-Resolver'),recent,...['isPrivate','isFork','isArchived'].map(k=>repo('Skip'+k,{[k]:true,pushedAt:'2026-01-04T00:00:00Z'}))]);
  const row=files['README.md'].split('<br>').find(r=>r.includes('assets/pit.svg'));
  assert.ok(row.includes('Khush-Ojha/New-API"')&&row.includes('TypeScript')&&row.includes('03 Jan 2026'));
  assert.ok(!row.includes('Skip'));
  for(const layout of ['','-phone']){
    assert.ok(files['assets/pit'+layout+'.svg'].includes('New-API'));
    assert.doesNotMatch(files['assets/pit'+layout+'-still.svg'],/<animate/);
  }
});
test('no stale links or empty headings for missing data',()=>{
  const files=render([repo('Other',{pushedAt:null}),repo('Mini-ORM',{isPrivate:true})]);
  assert.doesNotMatch(files['README.md'],/assets\/(pit|highlight)/);
  const one=render([repo('Mini-ORM'),repo('DNS-Resolver',{isArchived:true})]);
  assert.ok(one['assets/highlight-1.svg'].includes('InferSchema&lt;T&gt;'));
  assert.ok(!one['assets/highlight-2.svg']);
  assert.match(one['README.md'],/src\/types\.ts#L7-L21/);
});
