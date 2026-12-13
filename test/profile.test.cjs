'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {summary,calendar}=require('../scripts/stats.cjs');
const {collect,contacts,avatarType}=require('../scripts/github.cjs');
const {assemble,saved,portrait,sky}=require('../scripts/build.cjs');
const {circuit}=require('../scripts/circuit.cjs');
const {profile,avatar}=saved();
const today='2024-03-01';
const now=new Date(today+'T12:00:00.000Z');

test('pins stay in order and language shares use all eligible bytes',()=>{
  const repo=(name,props={})=>({name,languages:{Go:10},stars:1,...props});
  const result=summary({
    login:'Racer',through:today,contributions:{},pinned:['beta','fork','alpha','beta','gone'],
    repositories:[
      repo('racer'),repo('fork',{isFork:true}),repo('secret',{isPrivate:true}),
      repo('archive',{isArchived:true}),repo('alpha'),repo('beta'),repo('gamma'),
      repo('delta',{pushedAt:'2024-03-01',languages:{C:20,D:20,E:15,F:10,G:5}})
    ]
  });
  assert.deepEqual(result.featured.map(r=>r.name),['beta','alpha','delta','gamma']);
  assert.equal(result.latest.name,'delta');
  assert.equal(result.stars,4);
  assert.deepEqual(result.languages.map(l=>[l.name,l.pct]),
    [['Go','30.0%'],['C','20.0%'],['D','20.0%'],['E','15.0%'],['F','10.0%']]);
});

test('365-day and 30-day windows include the final UTC day and leap day',()=>{
  const a=calendar(today,{
    '2023-03-02':100,'2023-03-03':2,'2024-01-31':1,'2024-02-01':2,'2024-02-02':3,
    '2024-02-29':4,'2024-03-01':5,'2024-03-02':100
  });
  assert.equal(a.days.length,365);
  assert.equal(a.days[0].date,'2023-03-03');
  assert.equal(a.recent[0].date,'2024-02-01');
  assert.deepEqual([a.total,a.active,a.last30,a.streak,a.longest],[17,6,14,2,3]);
  assert.equal(calendar(today,{}).longest,0);
  assert.throws(()=>calendar(today,{[today]:-1}),/Invalid/);
});

test('social links are canonical and the portrait must be a raster image',()=>{
  assert.deepEqual(contacts([
    'https://x.com.fake/a','https://fake@x.com/test','https://linkedin.com/in/test/?trk=id',
    'http://twitter.com/test_name/','https://x.com/a/status/10','bad-url'
  ]),[['LinkedIn','https://www.linkedin.com/in/test'],['X','https://x.com/test_name']]);
  assert.match(avatarType(avatar),/^image\//);
  assert.throws(()=>avatarType(Buffer.from('<svg onload="f()"/>')),/Unsupported/);
});

function githubPage(after){
  const days=calendar(today,{[today]:2}).days.map(d=>({date:d.date,contributionCount:d.count}));
  const repo={
    name:after?'beta':'alpha',description:'A < B & C',primaryLanguage:{name:'Go'},
    pushedAt:now.toISOString(),stargazerCount:1,forkCount:0,
    languages:{totalCount:1,edges:[{node:{name:'Go'},size:100}]}
  };
  return {login:'Racer',bio:'Build & learn',location:null,avatarUrl:'https://avatars.githubusercontent.com/u/1',
    followers:{totalCount:8},twitterUsername:'driver',socialAccounts:{nodes:[]},
    pinnedItems:{nodes:[{owner:{login:'Racer'},name:'beta'},{owner:{login:'Other'},name:'alpha'}]},
    contributionsCollection:{contributionCalendar:{weeks:[{contributionDays:days}]}},
    repositories:{totalCount:3,pageInfo:{hasNextPage:!after,endCursor:after?null:'page2'},
      nodes:after?[repo]:[repo,{name:'racer'}]}
  };
}

test('refresh loads every page, skips the profile and only authenticates the API',async()=>{
  const cursors=[];
  const request=async(url,opts)=>{
    if(String(url)==='https://api.github.com/graphql'){
      assert.equal(opts.headers.Authorization,'Bearer example');
      const {variables}=JSON.parse(opts.body);
      assert.equal(variables.from,'2023-03-03T00:00:00.000Z');
      assert.equal(variables.to,now.toISOString());
      cursors.push(variables.after);
      return Response.json({data:{user:githubPage(variables.after)}});
    }
    assert.equal(String(url),'https://avatars.githubusercontent.com/u/1');
    assert.equal(opts.headers,undefined);
    return new Response(avatar);
  };
  const result=await collect('Racer','example',{request,now});
  assert.deepEqual(cursors,[null,'page2']);
  assert.deepEqual(result.profile.repositories.map(r=>r.name),['alpha','beta']);
  assert.deepEqual(result.profile.pinned,['beta']);
  assert.deepEqual(result.profile.contributions,{[today]:2});
  assert.deepEqual(result.profile.socials,['https://x.com/driver']);
  assert.deepEqual(result.avatar,avatar);
  const output=assemble(result.profile,result.avatar);
  assert.match(output['assets/driver.svg'],/Build &amp; learn/);
  assert.match(output['assets/project-1.svg'],/A &lt; B &amp; C/);
  assert.ok(!output['assets/project-3.svg']);
  assert.match(output['README.md'],/Racer\/beta/);
  assert.ok(output['README.md'].includes('2 contributions over 1 active day in the last 365 days'));
  assert.ok(output['README.md'].includes('Current streak 1 day. Longest streak 1 day.'));
});

test('incomplete data prevents a refresh',async()=>{
  const read=payload=>collect('Racer','example',{now,request:async()=>Response.json(payload)});
  await assert.rejects(read({errors:[{message:'Unavailable'}]}),/Unavailable/);
  const user=githubPage('page2');
  user.repositories.nodes[0].languages.totalCount=2;
  await assert.rejects(read({data:{user}}),/Incomplete language/);
  user.repositories.nodes[0].languages.totalCount=1;
  user.contributionsCollection.contributionCalendar.weeks[0].contributionDays.pop();
  await assert.rejects(read({data:{user}}),/Incomplete contribution/);
  assert.throws(()=>summary({...profile,repositories:[]}),/Missing language/);
});

test('the projected circuit loops and the labels stay on screen throughout a lap',()=>{
  const scene=circuit(summary(profile).languages,portrait(avatar),sky);
  assert.ok(scene.render(0)===scene.render(scene.lap));
  assert.ok(scene.render(0)!==scene.render(scene.lap/4));
  for(let step=0;step<500;step++){
    const positions=scene.cars.map((_,i)=>scene.pose(i,step*scene.lap/500));
    for(const p of positions){
      assert.ok(p.lx>p.w/2 && p.lx<1000-p.w/2);
      assert.ok(p.ly>p.h/2 && p.ly<590-p.h/2);
      for(const q of positions)if(q!==p){
        assert.ok(Math.abs(p.lx-q.lx)>(p.w+q.w)/2 || Math.abs(p.ly-q.ly)>(p.h+q.h)/2);
      }
    }
  }
});

test('saved data reproduces all linked images, including phone variants',()=>{
  const files=assemble(profile,avatar);
  const md=files['README.md'];
  const images=[...md.matchAll(/(?:src|srcset)="\.\/(assets\/[^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(images.sort(),Object.keys(files).filter(f=>f.startsWith('assets/')).sort());
  assert.doesNotMatch(md,/href="(?!https:\/\/)/);
  assert.match(files['assets/circuit.svg'],/<animateTransform\b/);
  for(const [file,svg] of Object.entries(files)){
    const actual=fs.readFileSync(path.resolve(__dirname,'..',file),'utf8').replace(/\r\n/g,'\n');
    assert.ok(actual===svg,'Rebuild '+file+' with node scripts/build.cjs');
    if(file.endsWith('.svg')){
      const markup=svg.replace(/data:image\/[^;"]+;base64,[^"]+/g,'');
      assert.ok(!/<script\b|href="https?:/i.test(markup),file+' must be self-contained');
      assert.ok(!/\b(NaN|Infinity)\b/.test(markup),file+' contains invalid coordinates');
    }
  }
});
