'use strict';
const fixture=require('./builds-fixture.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict');
const {engineeringNotes}=require('../scripts/notes.cjs');
const {assemble,saved}=require('../scripts/build.cjs');
const {profile,avatar}=saved();
const dns={name:'DNS-Resolver'},orm={name:'Mini-ORM'},account={login:'Khush-Ojha'};
test('engineering notes follow eligible featured projects, in order, with pinned code links',()=>{
  const featured=[orm,{name:'Other'},dns];
  const checked=require('../scripts/review.cjs').review(account,featured,fixture);
  const notes=engineeringNotes(account,featured,checked);
  assert.match(notes,/^<details>\n<summary>/);
  assert.ok(notes.indexOf('Mini-ORM')<notes.indexOf('DNS-Resolver'));
  assert.equal((notes.match(/\/blob\/[a-f0-9]{40}\/[\w./-]+#L\d+-L\d+/g)||[]).length,2);
  assert.ok(notes.includes('P01')&&notes.includes('P03')&&!notes.includes('P02'));
  assert.doesNotMatch(notes,/Other|Go-Key-Value|Load-Balancer/);
});
test('no empty disclosure or unrelated engineering claims',()=>{
  for(const entry of [{name:'Other'},{...dns,isArchived:true},{...dns,isFork:true},{...dns,isPrivate:true}]){
    assert.equal(engineeringNotes(account,[entry]),'');
  }
  assert.equal(engineeringNotes({login:'Other'},[dns]),'');
  const fresh=assemble({...profile,pinned:[],repositories:[{name:'New-Project',language:'Go',languages:{Go:25}}]},avatar);
  assert.match(fresh['README.md'],/project-1\.svg/);
  assert.doesNotMatch(fresh['README.md'],/<details>|Engineering notes|DNS-Resolver/);
});
test('notes are separate from the cards and history, with accessible contact text',()=>{
  const md=assemble({...profile,pinned:[dns.name],repositories:[{...dns,languages:{Go:25},language:'Go'}]},avatar,fixture)['README.md'];
  assert.match(md,/project-1\.svg[^]*?<\/p>\s*<details>[^]*?<\/details>\s*<p align="center">[^]*?history\.svg/);
  assert.equal((md.match(/<details>/g)||[]).length,1);
  assert.match(md,/<h4><samp>P01<\/samp> · DNS-Resolver · When should a cached address expire/);
  for(const label of ['Problem','Implementation','Trade-off','Next step'])assert.ok(md.includes('<strong>'+label+'</strong>'));
  assert.match(md,/View implementation/);
  assert.match(md,/assets\/featured\.svg[^]*?assets\/project-1\.svg[^]*?assets\/highlights\.svg[^]*?<details>[^]*?assets\/specs\.svg[^]*?assets\/history\.svg/);
  assert.doesNotMatch(md,/\?tab=overview/);
  assert.match(md,/main\.go#L24-L44/);
  assert.match(md,/evidence\/README\.md#dns-cache/);
  assert.doesNotMatch(md,/Cached DNS replies using each record/);
  const email=md.match(/href="mailto:([^"]+)"/);
  if(email)assert.ok(md.includes('alt="Email '+decodeURIComponent(email[1])+'"'));
  assert.doesNotMatch(md,/alt=""/);
});

test('the repository link follows the cards and the checkered flag follows Race History',()=>{
  const files=assemble({...profile,pinned:[dns.name],repositories:[{...dns,languages:{Go:2},language:'Go'}]},avatar);
  const md=files['README.md'];
  const rows=md.split('<br>');
  const index=rows.findIndex(row=>row.includes('assets/project-1.svg'));
  assert.ok(index>=0&&rows[index+1].includes('href="https://github.com/'+profile.login+'?tab=repositories"'));
  assert.ok(rows[index+1].includes('Explore all repositories'));
  assert.ok(rows.at(-2).includes('assets/history.svg')&&rows.at(-1).includes('assets/finish.svg'));
  assert.throws(()=>assemble({...profile,pinned:[],repositories:[]},avatar),/Missing language data/);
});

test('skill groups open matching source examples after reordering and custom groups stay plain',()=>{
  const skills=['Testing','Languages','Networking','Tooling','Extra'].map(name=>({name,items:['Go']}));
  const examples=new Map(skills.slice(0,4).map(({name})=>[name,['- **Go** · [Example](https://github.com/Khush-Ojha/Example/blob/'+'a'.repeat(40)+'/main.go)']]));
  const files=assemble({...profile,login:'Khush-Ojha',repositories:[{name:'Example',language:'Go',languages:{Go:1}}]},avatar,{skills,examples});
  const page=files['evidence/skills.md'];
  const rows=files['README.md'].split('<br>').filter(row=>row.includes('assets/skill-'));
  assert.equal(rows.length,3);
  for(const [i,{name}] of skills.entries()){
    const row=rows[Math.floor(i/2)],target='evidence/skills.md#'+name.toLowerCase();
    if(name==='Extra'){assert.ok(!row.includes('<a '));continue}
    assert.ok(page.includes('## '+name)&&row.includes(target));
    for(const suffix of ['','-phone','-compact','-laptop','-medium','-wide']){
      const id='assets/skill-'+(i+1)+suffix;
      assert.ok(files[id+'.svg'].includes(name.toUpperCase()));
      assert.match(files[id+'.svg'],/<animate/);
      assert.doesNotMatch(files[id+'-still.svg'],/<animate/);
    }
  }
});
