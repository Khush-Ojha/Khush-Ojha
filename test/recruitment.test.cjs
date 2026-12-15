'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {saved,assemble}=require('../scripts/build.cjs');
const {selectWork,fetchWork}=require('../scripts/work.cjs');
const {parseProfile}=require('../scripts/profile.cjs');
const {profile,avatar}=saved();
const source={...profile,login:'Khush-Ojha',through:'2026-12-15',pinned:['DNS-Resolver'],repositories:[{name:'DNS-Resolver',language:'Go',languages:{Go:90},pushedAt:'2026-01-02'}]};
const open={user:{login:source.login},html_url:'https://github.com/Khush-Ojha/DNS-Resolver/pull/2',state:'open',updated_at:'2026-12-01',title:'Add <cache> & tests',pull_request:{merged_at:null}};
const merged={...open,state:'closed',html_url:'https://github.com/example/demo/pull/4',title:'Document example',pull_request:{merged_at:'2026-12-04'}};
test('current work expires, closes and excludes unrelated, archived or invalid entries',()=>{
  const ignored=[{...open,updated_at:'2026-11-30'},{...open,state:'closed'},{...open,user:{login:'Someone'}},{...open,html_url:'https://other.example/K/D/pull/5'},{...merged,pull_request:{merged_at:null}},{...open,html_url:open.html_url.replace('DNS-Resolver','Not-Eligible')}];
  assert.deepEqual(selectWork(source,ignored),{});
  assert.deepEqual(selectWork({...source,repositories:source.repositories.map(r=>({...r,isArchived:true}))},[open]),{});
  const files=assemble({...source,work:{}},avatar);
  assert.doesNotMatch(files['README.md'],/In development|collaboration\.svg/);
  assert.match(files['README.md'],/Project spotlight/);
});
test('current work takes the Pit Wall slot and merged work has one separate accessible link',async()=>{
  const work=await fetchWork(source,async (url,opts)=>{
    assert.ok(!opts.headers.Authorization);
    const q=new URL(url).searchParams.get('q');
    assert.match(q,/is:public is:pr archived:false author:Khush-Ojha/);
    return Response.json({items:[q.includes('is:open')?open:merged]});
  });
  const files=assemble({...source,work},avatar);
  assert.equal(work.current.href,open.html_url);
  assert.equal(work.collaboration.href,merged.html_url);
  const readme=files['README.md'];
  assert.ok(readme.includes(open.html_url)&&readme.includes(merged.html_url));
  assert.ok(!readme.includes('Project spotlight'));
  for(const suffix of ['','-phone']){
    assert.match(files['assets/pit'+suffix+'.svg'],/Add &lt;cache&gt; &amp; tests/);
    assert.match(files['assets/collaboration'+suffix+'.svg'],/Merged · example\/demo #4/);
  }
});
test('profile preferences and five contact tiles keep correct destinations and proportions',()=>{
  const settings=parseProfile('## Location\nIndia\n## Work preferences\nOpen to remote work\n## Engine specifications\n- Languages | Go');
  const files=assemble(source,avatar,settings);
  const contact=files['README.md'].split('<br>')[1];
  assert.match(contact,/href="https:\/\/www.linkedin.com\/in\/khush-ojha\/"><picture>.*linkedin\.svg\?v=/);
  const links=[...contact.matchAll(/(?:<a href="([^"]+)"[^>]*>)?<picture>.*?<img src="\.\/assets\/([\w-]+)\.svg[^"]*"[^>]*width="(\d+)%"/g)];
  assert.equal(links.length,5);
  for(const [,href,id,width] of links){
    if(id==='linkedin')assert.equal(href,'https://www.linkedin.com/in/khush-ojha/');
    for(const [suffix,scale] of [['',10],['-phone',5]]){
      const svg=files['assets/'+id+suffix+'.svg'];
      assert.ok(svg.includes('width="'+Number(width)*scale+'"'));
    }
  }
  for(const suffix of ['','-phone','-still','-phone-still'])assert.ok(files['assets/driver'+suffix+'.svg'].includes('India · Open to remote work'));
});
test('each measurement leads to a documented experiment',()=>{
  const report=require('node:fs').readFileSync(require('node:path').join(__dirname,'../evidence/README.md'),'utf8');
  const data={...source,pinned:[],repositories:['DNS-Resolver','Load-Balancer','Mini-ORM','Go-Key-Value'].map(name=>({...source.repositories[0],name}))};
  const md=assemble(data,avatar)['README.md'];
  const anchors=[...md.matchAll(/evidence\/README\.md#([\w-]+)/g)];
  assert.equal(anchors.length,4);
  for(const [,id] of anchors)assert.ok(report.toLowerCase().includes('## '+id.replaceAll('-',' ')));
});
test('card technologies and results stay with each build when pins change',()=>{
  const pinned=['New-Project','Mini-ORM','DNS-Resolver'];
  const repositories=pinned.map(name=>({...source.repositories[0],name,language:name==='Mini-ORM'?'TypeScript':'Go'}));
  const files=assemble({...source,pinned,repositories},avatar);
  for(const suffix of ['','-phone','-still','-phone-still']){
    const tile=id=>files['assets/'+id+suffix+'.svg'];
    assert.doesNotMatch(tile('project-1'),/Jest|UDP|HTTP|TCP/);
    assert.match(tile('project-2'),/Mini ORM · TypeScript · Jest/);
    assert.match(tile('project-3'),/DNS Resolver · Go · UDP/);
    assert.match(tile('highlight-1'),/>P02<.*>Mini ORM</s);
    assert.match(tile('highlight-2'),/>P03<.*>DNS Resolver</s);
    assert.equal(tile('highlight-3'),undefined);
  }
});
