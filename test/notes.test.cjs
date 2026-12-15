'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {engineeringNotes}=require('../scripts/notes.cjs');
const {assemble,saved}=require('../scripts/build.cjs');
const {profile,avatar}=saved();
const dns={name:'DNS-Resolver'},orm={name:'Mini-ORM'},account={login:'Khush-Ojha'};
test('engineering notes follow eligible featured projects, in order, with pinned code links',()=>{
  const notes=engineeringNotes(account,[orm,{name:'Other'},dns]);
  assert.match(notes,/^<details>\n<summary>/);
  assert.ok(notes.indexOf('Mini-ORM')<notes.indexOf('DNS-Resolver'));
  assert.equal((notes.match(/\/blob\/[a-f0-9]{40}\/[\w./-]+#L\d+-L\d+/g)||[]).length,2);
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
  const md=assemble({...profile,pinned:[dns.name],repositories:[{...dns,languages:{Go:25},language:'Go'}]},avatar)['README.md'];
  assert.match(md,/project-1\.svg[^]*?<\/p>\s*<details>[^]*?<\/details>\s*<p align="center">[^]*?history\.svg/);
  assert.equal((md.match(/<details>/g)||[]).length,1);
  assert.match(md,/<h4>DNS-Resolver · <a href=/);
  assert.match(md,/assets\/featured\.svg[^]*?assets\/project-1\.svg[^]*?assets\/highlights\.svg[^]*?<details>[^]*?assets\/specs\.svg[^]*?assets\/history\.svg/);
  assert.doesNotMatch(md,/\?tab=overview/);
  assert.match(md,/main\.go#L24-L44/);
  assert.match(md,/evidence\/README\.md#dns-cache/);
  assert.doesNotMatch(md,/Cached DNS replies using each record/);
  const email=md.match(/href="mailto:([^"]+)"/);
  if(email)assert.ok(md.includes('alt="Email '+decodeURIComponent(email[1])+'"'));
  assert.doesNotMatch(md,/alt=""/);
});
