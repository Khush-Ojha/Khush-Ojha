'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {saved,assemble,portrait,sky}=require('../scripts/build.cjs');
const {parseProfile}=require('../scripts/profile.cjs');
const {createPanels}=require('../scripts/panels.cjs');
const {review,skillsPage}=require('../scripts/review.cjs');
const {profile,avatar}=saved();
const repo=name=>({name,head:'a'.repeat(40),description:'Public info '+name,language:'Rust',languages:{Rust:20}});
const sample=pinned=>({...profile,login:'Khush-Ojha',pinned,repositories:pinned.map(repo)});
const fixture=require('./builds-fixture.cjs');

test('the former five-pin exception follows GitHub order in both directions',()=>{
  const pins=['DNS-Resolver','Mini-ORM','Go-Key-Value','Load-Balancer','Server-Go'];
  for(const order of [pins,pins.slice().reverse()]){
    const {featured}=createPanels(sample(order),portrait(avatar),sky,fixture);
    assert.deepEqual(featured.map(r=>r.name),order.slice(0,4));
  }
});

test('four replacements keep their own URLs and descriptions and hide unmatched sections',()=>{
  const pins=['One','Two','Three','Four'],warnings=[];
  const files=assemble(sample(pins),avatar,fixture,warnings);
  const md=files['README.md'];
  for(const [i,name] of pins.entries()){
    assert.ok(md.includes('/'+name+'"><picture>'));
    assert.ok(files['assets/project-'+(i+1)+'.svg'].includes('Public info '+name));
    for(const kind of ['secondary technology','engineering note','evidence']){
      assert.ok(warnings.some(text=>text.startsWith(name+' ')&&text.includes(kind)));
    }
  }
  assert.doesNotMatch(md,/<details>|highlight-|highlights\.|DNS-Resolver|Mini-ORM|missing evidence/);
  assert.equal(Object.keys(files).filter(p=>p.startsWith('assets/highlight')).length,0);
});

test('all card image URLs change with their content and unrelated card URLs stay stable',()=>{
  const data=sample(['One','Two']);
  function urls(){
    const files=assemble(data,avatar,fixture);
    const result=new Map();
    for(const [,path,hash] of files['README.md'].matchAll(/\.\/(assets\/project-\d[\w-]*\.svg)\?v=([a-f0-9]{12})/g)){
      assert.equal(hash,createHash('sha256').update(files[path]).digest('hex').slice(0,12));
      result.set(path,hash);
    }
    return result;
  }
  const before=urls();
  data.repositories[0].description='Fresh summary';
  const after=urls();
  assert.equal(before.size,24);
  for(const [file,hash] of before)assert.equal(after.get(file)===hash,file.startsWith('assets/project-2'));
});

test('a changed commit retires stale details and a matching report and revision restore them',()=>{
  const data=sample(['DNS-Resolver']),r=data.repositories[0];
  const check=()=>review(data,[r],fixture);
  for(const head of [null,r.head]){
    r.head=head;
    const result=check();
    assert.deepEqual(result.projects.get(r.name),{title:'DNS Resolver'});
    assert.ok(result.warnings.some(w=>w.includes('revision changed')));
    const files=assemble(data,avatar,fixture);
    assert.doesNotMatch(files['README.md'],/<details>|highlight-|UDP/);
    assert.match(files['assets/project-1.svg'],/Public info DNS-Resolver/);
  }
  r.head=fixture.projects.get(r.name).Revision;
  assert.ok(check().projects.get(r.name).note);
  assert.ok(check().projects.get(r.name).evidence);
  assert.ok(!review(data,[r],fixture,'## dns cache\nUnverified').projects.get(r.name).evidence);
});

test('editable availability and source links track the current skills and commits',()=>{
  const data=sample(['App']),r=data.repositories[0];
  const config=parseProfile('## Availability\nSeeking internships\n## Engine specifications\n- Languages | Rust\n## Source examples\n### Languages\n- **Rust** · [Example](https://github.com/Khush-Ojha/App/blob/'+r.head+'/src/main.rs#L1-L3) supported here.');
  const first=assemble(data,avatar,config);
  assert.match(first['README.md'],/skills\.md#languages/);
  assert.match(first['evidence/skills.md'],/src\/main.rs/);
  assert.match(first['assets/driver-phone.svg'],/Seeking internships/);
  config.availability='';
  r.head='b'.repeat(40);
  const warnings=[],second=assemble(data,avatar,config,warnings);
  assert.doesNotMatch(second['README.md'],/skills\.md#languages|Seeking internships/);
  assert.doesNotMatch(second['assets/driver.svg'],/Seeking internships|#8ddaff/);
  assert.doesNotMatch(second['evidence/skills.md'],/src\/main.rs/);
  assert.ok(warnings.some(w=>w.includes('Rust example')));
  r.head='a'.repeat(40);
  config.skills[0].items=['Ruby'];
  assert.doesNotMatch(skillsPage(review(data,[r],config).groups),/Rust/);
});
