'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {xml}=require('./stats.cjs');
const {collect,avatarType}=require('./github.cjs');
const {createPanels}=require('./panels.cjs');
const {illuminate}=require('./motion.cjs');
const {engineeringNotes}=require('./notes.cjs');
const {fetchWork}=require('./work.cjs');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p));
const sky=read('scripts/art/space.png').toString('base64');
const portrait=avatar=>'data:'+avatarType(avatar)+';base64,'+avatar.toString('base64');
const cardSizes=[['-compact',1099,312],['-laptop',1159,326],['-medium',1219,366],['-wide',1279,394]];
const count=(n,unit)=>n+' '+unit+(n===1?'':'s');

function anchor(url,content){
  if(!url)return content;
  const title=url.startsWith('mailto:')?` title="${xml(decodeURIComponent(new URL(url).pathname))}"`:'';
  return `<a href="${xml(url)}"${title}>${content}</a>`;
}
function assemble(profile,avatar,settings,warnings=[]){
  const {checked,links,base,featured,hero,heroTitle,bio,bioTitle,contact,specs,specsTitle,skillGroups,skillCard,browse,finish,section,card,projectTitle,activity:a,history,intro,collaboration,highlights,highlightsHeader}=createPanels(profile,portrait(avatar),sky,settings);
  warnings.push(...checked.warnings);
  const rows=[],files={};
  function tile(id,alt,render,options={}){
    const {href,width='100%',motion=true,paired=false}=options;
    for(const phone of [false,true]){
      const key='assets/'+id+(phone?'-phone':'');
      const svg=render(phone,motion);
      files[key+'.svg']=motion?illuminate(id,phone,svg):svg;
      if(motion)files[key+'-still.svg']=render(phone,false);
      // Each card fills the available column on phones and tablets. Keep its viewBox.
      if(paired&&phone){
        for(const state of motion?['','-still']:['']){
          const file=key+state+'.svg';
          files[file]=files[file].replace(/width="420" height="(\d+)"/,(_,h)=>`width="840" height="${2*h}"`);
        }
      }
    }
    // Hash the exact bytes written for each size and motion preference.
    function url(suffix){
      const file=`assets/${id}${suffix}.svg`;
      const version=createHash('sha256').update(files[file].replace(/[ \t]+$/gm,'')).digest('hex').slice(0,12);
      return './'+file+'?v='+version;
    }
    const source=(suffix,media)=>`<source media="${media}" srcset="${url(suffix)}">`;
    // Intrinsic card sizes let a pair fit beside GitHub's sidebar without
    // shrinking the phone cards to half width or duplicating any links.
    const sizes=paired?[['-phone',1023],...cardSizes]:[['-phone',760]];
    if(paired){
      for(const [suffix,,w] of cardSizes){
        for(const state of motion?['','-still']:['']){
          const key='assets/'+id;
          files[key+suffix+state+'.svg']=files[key+state+'.svg'].replace(/width="(\d+)" height="(\d+)"/,(_,width,height)=>`width="${w}" height="${(height*w/width).toFixed(2)}"`);
        }
      }
    }
    const reduce='(prefers-reduced-motion: reduce)';
    const versions=sizes.map(([suffix,max])=>{
      const small=`(max-width: ${max}px)`;
      return (motion?source(suffix+'-still',small+' and '+reduce):'')+source(suffix,small);
    }).join('')+(motion?source('-still',reduce):'');
    const pic=`<picture>${versions}<img src="${url('')}" alt="${xml(alt)}"${paired?'':` width="${width}"`}></picture>`;
    return anchor(href,pic);
  }
  rows.push([tile('driver',bioTitle,bio)]);
  rows.push(links.map(c=>{
    const label=c.name==='X'?'X '+c.handle:c.name==='Email'&&c.href?'Email '+decodeURIComponent(new URL(c.href).pathname):c.name;
    return tile(c.id,label+(c.href?'':' (not linked yet)'),phone=>contact(c,phone),{width:c.width+'%',href:c.href,motion:false});
  }));
  rows.push([tile('circuit',heroTitle,(phone,live)=>hero(phone,0,live),{href:base+'?tab=repositories'})]);
  if(featured.length)rows.push([tile('featured','Featured builds',phone=>section(phone))]);
  const projects=featured.map((repo,i)=>{
    const href=base+'/'+encodeURIComponent(repo.name);
    return tile('project-'+(i+1),projectTitle(repo),
      (phone,live)=>card(repo,i,phone,live),{href,paired:true});
  });
  for(let i=0;i<projects.length;i+=2)rows.push(projects.slice(i,i+2));
  if(featured.length)rows.push([tile('browse','Explore all repositories',browse,{href:base+'?tab=repositories',motion:false})]);
  if(highlights.length){
    rows.push([tile('highlights','Engineering evidence · Tested on pinned revisions',highlightsHeader)]);
    highlights.forEach(({href,title,draw},i)=>rows.push([tile('highlight-'+(i+1),title,draw,{href})]));
  }
  const split=rows.length,notes=engineeringNotes(profile,featured,checked);
  if(collaboration)rows.push([tile('collaboration',collaboration.title,collaboration.draw,{href:collaboration.href,motion:false})]);
  if(skillGroups.length){
    rows.push([tile('specs',specsTitle,specs)]);
    const groups=skillGroups.map(({href,title},i)=>tile('skill-'+(i+1),title,phone=>skillCard(i,phone),{paired:true,href}));
    for(let i=0;i<groups.length;i+=2)rows.push(groups.slice(i,i+2));
  }
  const facts=`${count(a.total,'contribution')} over ${count(a.active,'active day')} in the last 365 days through ${profile.through}.`;
  rows.push([tile('history','Race History. '+facts,history)]);
  rows.push([tile('finish','Checkered flag',finish,{motion:false})]);
  const block=group=>'<p align="center">'+group.map(row=>row.join('')).join('<br>')+'</p>\n';
  // Keep the introduction selectable between contact links and the circuit.
  const lead=intro?block(rows.slice(0,2))+'\n<p align="center">'+xml(intro)+'</p>\n\n':'';
  const main=block(rows.slice(intro?2:0,notes?split:rows.length));
  const md=lead+main+(notes?'\n'+notes+'\n\n'+block(rows.slice(split)):'');
  const outputs={'README.md':md,'evidence/skills.md':require('./review.cjs').skillsPage(checked.groups)};
  for(const [file,svg] of Object.entries(files))outputs[file]=svg.replace(/[ \t]+$/gm,'');
  return outputs;
}
function saved() {
  return {profile:JSON.parse(read('data/profile.json')),avatar:read('data/avatar')};
}
async function build(live=false){
  const data=live?await collect('Khush-Ojha',process.env.GITHUB_TOKEN):saved();
  if(live)data.profile.work=await fetchWork(data.profile);
  const warnings=[];
  const outputs=assemble(data.profile,data.avatar,undefined,warnings);
  for(const warning of warnings){
    const message=warning.replaceAll('%','%25').replaceAll('\r','%0D').replaceAll('\n','%0A');
    console.warn((process.env.GITHUB_ACTIONS?'::warning file=scripts/profile.md::':'Review: ')+message);
  }
  if(live) {
    outputs['data/profile.json']=JSON.stringify(data.profile,null,2)+'\n';
    outputs['data/avatar']=data.avatar;
  }
  // Prepare every image in memory before writing. A failed API call leaves the last build intact.
  fs.mkdirSync(path.join(root,'assets'),{recursive:true});
  for(const [name,content] of Object.entries(outputs)){
    fs.writeFileSync(path.join(root,name),content);
  }
  for(const name of fs.readdirSync(path.join(root,'assets'))){
    if(/^((project-[1-4]|specs|skill-\d+|browse|featured|pit|behind|highlights|highlight-[1-4]|collaboration)(-phone|-compact|-laptop|-medium|-wide)?(-still)?|activity(-small)?|builds(-small)?|driver-small)\.svg$/.test(name)&&!outputs['assets/'+name]){
      fs.unlinkSync(path.join(root,'assets',name));
    }
  }
  console.log('Rendered '+data.profile.login+' through '+data.profile.through);
}
if(require.main===module)build(process.argv.includes('--refresh')).catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={assemble,saved,build,portrait,sky};
