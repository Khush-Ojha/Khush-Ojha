'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {summary,calendar}=require('../scripts/stats.cjs');
const {collect,contacts,avatarType}=require('../scripts/github.cjs');
const {assemble,saved,portrait,sky}=require('../scripts/build.cjs');
const {createPanels}=require('../scripts/panels.cjs');
const {pose,drift,period,course,radius,labelFor,capacity,camera}=require('../scripts/circuit.cjs');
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

test('seasons span the full UTC calendar year and count through the refresh day',()=>{
  const a=calendar(today,{
    '2023-03-02':100,'2023-03-03':2,'2024-01-31':1,'2024-02-01':2,'2024-02-02':3,
    '2024-02-29':4,'2024-03-01':5,'2024-03-02':100
  });
  assert.equal(a.days.length,366);
  assert.equal(a.days[0].date,'2024-01-01');
  assert.equal(a.days[59].date,'2024-02-29');
  assert.equal(a.days[61].count,null);
  assert.equal(a.days.at(-1).date,'2024-12-31');
  assert.deepEqual([a.total,a.active,a.streak,a.longest],[15,5,2,3]);
  assert.equal(calendar(today,{}).longest,0);
  assert.throws(()=>calendar(today,{[today]:-1}),/Invalid/);
});

test('Race History resets on January 1 and keeps future cells out of the scan',()=>{
  const through='2027-01-01';
  const contributions={'2026-12-31':9,[through]:1,'2027-01-02':3};
  const files=assemble({...profile,through,contributions},avatar);
  assert.ok(files['README.md'].includes('Season 2027. 1 contribution over 1 active day through 2027-01-01.'));
  for(const suffix of ['','-phone']){
    const key='assets/history'+suffix;
    const still=files[key+'-still.svg'],live=files[key+'.svg'];
    assert.match(still,/SEASON 2027/);
    assert.doesNotMatch(still,/2026-12|365 DAYS|<animate/);
    assert.equal((still.match(/ · Upcoming</g)||[]).length,364);
    assert.match(still,/<title>2027-01-01 · 1<\/title>/);
    assert.match(still,/<title>2027-12-31 · Upcoming<\/title>/);
    const mask=live.match(/<clipPath id="activity">(.*?)<\/clipPath>/)[1];
    assert.equal((mask.match(/<rect /g)||[]).length,1);
    assert.match(live,/dur="20s"/);
  }
  const leap=calendar('2028-12-31',{'2028-01-01':3,'2028-12-31':5});
  assert.equal(leap.days.length,366);
  assert.equal(leap.total,8);
  assert.ok(leap.days.every(day=>day.count!==null));
  assert.equal(calendar('2029-01-01',contributions).total,0);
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
  const days=calendar(today,{[today]:2}).days.filter(d=>d.date<=today).map(d=>({date:d.date,contributionCount:d.count}));
  const repo={
    defaultBranchRef:after?null:{target:{oid:'b'.repeat(40)}},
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
      assert.equal(variables.from,'2024-01-01T00:00:00.000Z');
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
  assert.deepEqual(result.profile.repositories.map(r=>r.head),['b'.repeat(40),null]);
  assert.deepEqual(result.profile.pinned,['beta']);
  assert.deepEqual(result.profile.contributions,{[today]:2});
  assert.deepEqual(result.profile.socials,['https://x.com/driver']);
  assert.deepEqual(result.avatar,avatar);
  const output=assemble(result.profile,result.avatar,{intro:'',role:'',skills:[]});
  assert.doesNotMatch(output['README.md'],/Build &amp; learn/);
  assert.match(output['assets/project-1.svg'],/A &lt; B &amp; C/);
  assert.ok(!output['assets/project-3.svg']);
  assert.match(output['README.md'],/Racer\/beta/);
  assert.ok(output['README.md'].includes('Season 2024. 2 contributions over 1 active day through 2024-03-01'));
  assert.doesNotMatch(output['README.md'],/current streak|longest streak/i);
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

const {languages,dimensions,hero}=createPanels(profile,portrait(avatar),sky);
test('three equal course sectors at 120-degree intervals',()=>{
  const distances=[0,0,0];
  course.forEach((p,i)=>{
    const next=course[(i+1)%course.length];
    distances[Math.floor(i*3/course.length)]+=Math.hypot(...p.map((v,k)=>next[k]-v));
  });
  assert.ok(Math.max(...distances)-Math.min(...distances)<1e-6);
});
test('the entire course is outside the terrain',()=>{
  assert.ok(course.every(p=>Math.hypot(...p)>radius+20));
});
test('the star field, camera and cars loop on both layouts',()=>{
  for(const small of [false,true])assert.ok(hero(small,0,false)===hero(small,period,false));
});
function sampleLap(languages){
  const passes=languages.map(()=>({hidden:false,crossed:false}));
  const d=dimensions(false);
  for(let j=0;j<2000;j++){
    const t=period*j/2000, movement=drift(t);
    const cars=languages.map((_,i)=>pose(t,i,languages));
    for(const [i,p] of cars.entries()){
      if(p.radial<radius-20)passes[i][p.front?'crossed':'hidden']=true;
      if(p.clearance<.15)continue;
      const x=d.x+d.k*(movement.x+movement.k*p.lx),y=d.y+d.k*(movement.y+movement.k*p.ly);
      const half=d.k*movement.k*p.width/2;
      assert.ok(x-half>14&&x+half<d.w-14&&y>21&&y<d.h-21,'Keep labels within the scene');
      for(const q of cars){
        if(p!==q&&q.clearance>.15){
          assert.ok(Math.abs(p.lx-q.lx)>(p.width+q.width)/2+3||Math.abs(p.ly-q.ly)>21,'Keep labels separated');
        }
        if(q.front||q.radial>radius-18){
          const gap=Math.hypot(Math.max(0,Math.abs(q.x-p.lx)-p.width/2),Math.max(0,Math.abs(q.y-p.ly)-8));
          assert.ok(gap>q.scale*30,'Keep the car visible');
        }
      }
    }
  }
  assert.ok(passes.every(x=>x.hidden&&x.crossed));
}
test('the foreground and far side both carry cars, with readable labels',()=>{
  sampleLap(languages);
});
test('one to five simultaneous languages fit even with long names',()=>{
  const rows=['TypeScript','JavaScript','Jupyter Notebook','Visual Basic .NET','A very long new language'];
  for(let i=1;i<=capacity;i++){
    const entries=rows.slice(0,i).map((name)=>({name,pct:(100/i).toFixed(1)+'%'}));
    assert.ok(entries.every(row=>Array.from(labelFor(row.name)).length<=10));
    sampleLap(entries);
    for(const phone of [false,true]){
      const image=hero(phone,0,false,'all',entries);
      assert.equal((image.match(/id="car\d"/g)||[]).length,i);
      assert.ok(image.includes(entries[i-1].name));
      assert.ok(image.includes(labelFor(entries[i-1].name)));
    }
  }
});
test('a sixth language replaces a car only after entering the top five',()=>{
  const usage={Go:600,Python:300,TypeScript:90,HTML:50,JavaScript:20};
  const readRanks=bytes=>summary({
    login:'Test',through:'2026-12-13',pinned:[],contributions:{},
    repositories:[{name:'Example',stars:0,languages:{...usage,Rust:bytes}}]
  }).languages;
  const below=readRanks(10),promoted=readRanks(60);
  assert.equal(below.length,5);
  assert.deepEqual(below.map(row=>row.name),Object.keys(usage));
  assert.deepEqual(promoted.map(row=>row.name),['Go','Python','TypeScript','Rust','HTML']);
  const tracks=s=>Array.from(s.matchAll(/<path id="(?:far|near)" d="([^"]+)"/g),m=>m[1]);
  const before=hero(false,0,false,'all',below);
  const after=hero(false,0,false,'all',promoted);
  assert.equal(tracks(before).length,2);
  assert.deepEqual(tracks(before),tracks(after));
  assert.ok(!before.includes('Rust')&&after.includes('Rust')&&!after.includes('JavaScript'));
  sampleLap(promoted);
});
test('large input cannot add extra vehicles or change the frame',()=>{
  const rows=Array.from({length:24},(_,i)=>({name:'Lang-'+i,pct:'4.2%'}));
  for(const phone of [true,false]){
    assert.ok(hero(phone,0,false,'all',rows)===hero(phone,0,false,'all',rows.slice(0,5)));
  }
  const {w,h,k}=dimensions(false);
  for(let tick=0;tick<40;tick++){
    const points=course.map(camera(tick));
    const span=axis=>{
      const values=points.map(p=>p[axis]);
      return k*drift(tick).k*(Math.max(...values)-Math.min(...values));
    };
    assert.ok(span('x')<.47*w);
    // The cropped frame keeps the original track size and ample label clearance.
    assert.ok(span('y')<272);
    for(const p of points){
      const y=dimensions(false).y+drift(tick).y+k*drift(tick).k*p.y;
      assert.ok(y>118&&h-y>128);
    }
  }
});
test('moon rotation covers the sphere once, stays between the rails and respects reduced motion',()=>{
  const {moon,rotation,columns,rows,frames}=require('../scripts/moon.cjs');
  const sprite=moon(radius,true);
  const steps=sprite.match(/values="([^"]+)"/)[1].split(';');
  assert.equal(steps.length,frames);
  assert.equal(new Set(steps).size,frames);
  assert.equal(rotation%period,0);
  assert.ok(sprite.includes('calcMode="discrete" dur="'+rotation+'s"'));
  for(let i=0;i<frames;i++){
    assert.equal(steps[i],[i%columns,Math.floor(i/columns)%rows].map(v=>-v*2*radius).join(' '));
  }
  for(const phone of [false,true]){
    const live=hero(phone,0,true);
    const still=hero(phone,0,false);
    const index=live.indexOf(moon(radius,true,phone));
    assert.ok(index>0&&live.indexOf('href="#far"')<index&&live.indexOf('href="#near"')>index);
    assert.ok(still.includes(moon(radius,false)));
    assert.doesNotMatch(still,/<animate|id="moonEdge"/);
  }
});
test('Email hover shows the address without adding a second contact row',()=>{
  const md=assemble(profile,avatar)['README.md'];
  const {readLinks}=require('../scripts/contacts.cjs');
  const email=readLinks(profile).find(c=>c.id==='email');
  if(email.href){
    const {xml}=require('../scripts/stats.cjs');
    const address=decodeURIComponent(new URL(email.href).pathname);
    assert.ok(md.includes('<a href="'+xml(email.href)+'" title="'+xml(address)+'"><picture>'));
    assert.ok(md.includes('href="https://www.linkedin.com/in/khush-ojha/"'));
  }
  const rows=md.split('<br>');
  assert.ok(rows[0].includes('assets/driver.svg'));
  assert.ok(md.indexOf('assets/circuit.svg')>md.indexOf('assets/x.svg'));
  const contacts=rows[1].split('</p>')[0];
  const widths=[...contacts.matchAll(/width="(\d+)%"/g)].map(m=>Number(m[1]));
  assert.equal(widths.reduce((a,b)=>a+b,0),100);
  assert.deepEqual([...contacts.matchAll(/<img src="\.\/assets\/([\w-]+)\.svg/g)].map(m=>m[1]),
    ['resume','email','portfolio','linkedin','x']);
  assert.doesNotMatch(md,/mail\.google\.com|<code>/);
  assert.doesNotMatch(contacts,/<details>/);
});
test('X handles retain side padding on phone and desktop',()=>{
  for(const handle of ['syntax_free','abcdefghijklmno']){
    const files=assemble({...profile,socials:['https://x.com/'+handle]},avatar);
    for(const phone of [false,true]){
      const svg=files[phone?'assets/x-phone.svg':'assets/x.svg'];
      assert.ok(svg.includes('>@'+handle+'</text>'));
      const width=Number(svg.match(/textLength="([\d.]+)"/)[1]);
      assert.ok(width>0&&width<=(phone?111:148));
      if(phone&&handle==='syntax_free')assert.match(svg,/font-size="17"/);
    }
  }
});
test('Featured Builds pairs independent links and keeps both still and animated artwork',()=>{
  const projects=Array.from({length:4},(_,i)=>({...profile.repositories[0],name:'Example-'+i}));
  const files=assemble({...profile,repositories:projects,pinned:projects.map(p=>p.name)},avatar);
  const grid=files['README.md'].split('<br>').filter(row=>row.includes('assets/project-'));
  assert.equal(grid.length,2);
  projects.forEach((repo,i)=>{
    const row=grid[Math.floor(i/2)],id='project-'+(i+1);
    assert.equal((row.match(/<img src="\.\/assets\/project-[1-4]\.svg\?v=[a-f0-9]{12}" alt="[^"]+">/g)||[]).length,2);
    assert.ok(row.includes('/'+repo.name+'"><picture>'));
    for(const suffix of ['','-phone','-compact','-medium']){
      const path='assets/'+id+suffix;
      assert.ok(row.includes(path+'.svg')&&row.includes(path+'-still.svg'));
      assert.match(files[path+'.svg'],/<animate/);
      assert.doesNotMatch(files[path+'-still.svg'],/<animate/);
      if(suffix==='-phone')assert.match(files[path+'.svg'],/width="420" height="\d+"/);
      if(!suffix)assert.match(files[path+'.svg'],/width="420" height="166"/);
      if(suffix==='-compact')assert.match(files[path+'.svg'],/width="312" height="123.31"/);
      if(suffix==='-medium')assert.match(files[path+'.svg'],/width="366" height="144.66"/);
    }
  });
});
test('the four racing illustrations stay in place when pins change',()=>{
  const {illustration}=require('../scripts/illustrations.cjs');
  const order=['Mini-ORM','Other','DNS-Resolver','Load-Balancer'];
  const data={...profile,pinned:order,repositories:order.map(name=>({...profile.repositories[0],name}))};
  const files=assemble(data,avatar);
  for(const [i,name] of order.entries()){
    for(const suffix of ['','-phone']){
      const key='assets/project-'+(i+1)+suffix;
      const live=files[key+'.svg'],still=files[key+'-still.svg'];
      assert.ok(live.includes(illustration(i,true)),name);
      assert.ok(still.includes(illustration(i,false)),name);
      assert.doesNotMatch(still,/<animate/);
    }
  }
});
test('the skills grid wraps additional entries and escapes custom labels',()=>{
  const make=items=>createPanels(profile,portrait(avatar),sky,{skills:[{name:'Custom',items}]}).skillCard(0,true);
  const rows=make(['C++','Rust','Test & Build','More tooling','Python','Go','TypeScript']);
  const height=svg=>Number(svg.match(/height="(\d+)"/)[1]);
  assert.ok(height(rows)>height(make(['C++'])));
  assert.ok(rows.includes('Test &amp; Build'));
  assert.equal((rows.match(/scale\(\.75\)/g)||[]).length,7);
});
test('saved data reproduces all linked images, including phone variants',()=>{
  const files=assemble(profile,avatar);
  const md=files['README.md'];
  const images=[...md.matchAll(/(?:src|srcset)="\.\/(assets\/[^"?]+)(?:\?v=[a-f0-9]{12})?"/g)].map(m=>m[1]);
  assert.deepEqual(images.sort(),Object.keys(files).filter(f=>f.startsWith('assets/')).sort());
  assert.doesNotMatch(md,/href="(?!(?:https:\/\/|mailto:))/);
  assert.doesNotMatch(md,/last 30 days/);
  const {illuminate,lap}=require('../scripts/motion.cjs');
  for(const key of images.filter(name=>name.endsWith('-still.svg'))){
    const [,id,layout]=key.match(/^assets\/(.+?)(-phone|-compact|-medium)?-still\.svg$/);
    const phone=layout==='-phone';
    const still=files[key],live=files[key.replace('-still.svg','.svg')];
    assert.doesNotMatch(still,/<animate/);
    assert.ok(live.includes('id="moonlight"')&&live.includes('dur="'+lap+'s"'),key);
    assert.ok(illuminate(id,!!phone,still,0)===illuminate(id,!!phone,still,lap),key);
  }
  for(const id of ['driver','history',...(files['assets/specs.svg']?['specs']:[])]){
    for(const suffix of ['','-phone'])assert.ok(files['assets/'+id+suffix+'-still.svg']);
  }
  assert.match(files['assets/circuit.svg'],/<animateTransform\b/);
  for(const [file,svg] of Object.entries(files)){
    const actual=fs.readFileSync(path.resolve(__dirname,'..',file),'utf8').replace(/\r\n/g,'\n');
    assert.ok(actual===svg,'Rebuild '+file+' with node scripts/build.cjs');
    if(file.endsWith('.svg')){
      if(!file.startsWith('assets/finish'))assert.match(svg,/<rect width="\d+" height="\d+" fill="#000"\/>/,file);
      const markup=svg.replace(/data:image\/[^;"]+;base64,[^"]+/g,'');
      assert.ok(!/<script\b|href="https?:/i.test(markup),file+' must be self-contained');
      assert.ok(!/\b(NaN|Infinity)\b/.test(markup),file+' contains invalid coordinates');
      for(const [,values,times] of markup.matchAll(/values="([^"]+)" keyTimes="([^"]+)"/g)){
        const keys=times.split(';').map(Number);
        assert.equal(keys.length,values.split(';').length,file);
        assert.ok(keys[0]===0&&keys.at(-1)===1&&keys.every((k,i)=>!i||k>keys[i-1]),file);
      }
    }
  }
});
test('each driver URL identifies its exact artwork, including phone and still variants',()=>{
  const {createHash}=require('node:crypto');
  const versions=settings=>{
    const files=assemble(profile,avatar,settings);
    const urls=[...files['README.md'].matchAll(/\.\/(assets\/driver[\w-]*\.svg)\?v=([a-f0-9]{12})/g)];
    assert.equal(new Set(urls.map(m=>m[1])).size,4);
    return urls.map(([,file,hash])=>{
      assert.equal(hash,createHash('sha256').update(files[file]).digest('hex').slice(0,12));
      return hash;
    });
  };
  const before=versions(),after=versions({role:'Updated role',intro:'New intro',skills:[]});
  assert.ok(before.every((hash,i)=>hash!==after[i]));
});
test('editable skills, annual race history and pin changes',()=>{
  const {parseProfile}=require('../scripts/profile.cjs');
  const data=parseProfile('## Role\nDeveloper\n## Engine specifications\n- Tools | Git, Docker');
  assert.deepEqual(data.skills,[{name:'Tools',items:['Git','Docker']}]);
  assert.equal(data.intro,'');
  assert.throws(()=>parseProfile('## Engine specifications\n- no separator'));
  const pinned=profile.pinned.slice().reverse();
  const panels=createPanels({...profile,pinned},portrait(avatar),sky);
  assert.deepEqual(panels.featured,summary({...profile,pinned}).featured);
  for(const phone of [true,false]){
    const history=panels.history(phone);
    assert.match(history,/RACE HISTORY/);
    assert.equal((history.match(/<title>/g)||[]).length,panels.activity.days.length);
    assert.doesNotMatch(history,/TELEMETRY|<animate|30 days/);
    assert.ok(history.includes(panels.activity.facts));
    assert.match(panels.specs(phone),/ENGINE SPECIFICATIONS/);
  }
  assert.ok(Buffer.byteLength(panels.hero(true))<Buffer.byteLength(panels.hero(false)));
});
test('custom roles and long project names stay readable without changing the project URL',()=>{
  const project={...profile.repositories[0],name:'Example-'+'x'.repeat(72),description:'Detailed notes '.repeat(17)};
  const source={...profile,pinned:[project.name],repositories:[project]};
  const data={role:'Cloud & API Engineer',intro:'Ship <small> changes.',skills:[{name:'Tools',items:['Git','Docker']}]};
  const output=assemble(source,avatar,data);
  for(const suffix of ['','-phone']){
    const driver=output['assets/driver'+suffix+'.svg'];
    assert.match(driver,/<text[^>]*>Cloud &amp; API/);
    assert.doesNotMatch(driver,/Ship &lt;small&gt; changes/);
  }
  assert.match(output['README.md'],/<p align="center">Ship &lt;small&gt; changes\.<\/p>/);
  assert.ok(output['README.md'].includes('/'+project.name+'"'));
  const visible=output['assets/project-1.svg'].match(/<text[^>]*>[^<]+/g);
  assert.ok(visible.some(row=>row.endsWith('…')));
  assert.ok(visible.length<=6); // slot, language, title and up to three lines of copy
});
