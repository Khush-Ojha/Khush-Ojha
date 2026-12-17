'use strict';
const fs=require('node:fs'),path=require('node:path');
const {settings}=require('./profile.cjs');
const {includesProject}=require('./stats.cjs');
const report=fs.readFileSync(path.join(__dirname,'../evidence/README.md'),'utf8');
const slug=name=>name.toLowerCase().replace(/[^a-z0-9 -]/g,'').replaceAll(' ','-');
const commit=/^[a-f0-9]{40}$/;
const sourcePath=/^(?!.*\.\.)[\w.-]+(?:\/[\w.-]+)*(?:#L\d+(?:-L\d+)?)?$/;
// Old saved snapshots have no head field. New refreshes explicitly store null
// for an empty default branch so it cannot inherit a previous project's data.
const changed=(repo,revision)=>repo.head!==undefined&&repo.head!==revision;

function review(profile,featured,config=settings,reportText=config.reportText??report){
  const projects=new Map(),groups=new Map(),warnings=[];
  if(profile.login.toLowerCase()!=='khush-ojha')return {projects,groups,warnings};
  const reports=new Map(reportText.split(/^## /m).slice(1).map(block=>{
    const [title,...body]=block.split(/\r?\n/);
    return [slug(title),body.join('\n')];
  }));
  for(const repo of featured){
    const name=repo.name;
    const fields=(config.projects??settings.projects).get(name)||{};
    const revision=fields.Revision;
    const current=commit.test(revision)&&!changed(repo,revision);
    const entry={title:fields.Title||name};
    projects.set(name,entry);
    if(revision&&!current){
      warnings.push(name+' — revision changed or invalid. Review the summary, technology, notes and measurements.');
      continue;
    }
    entry.technology=fields.Technology;
    entry.summary=fields.Summary;
    if(!entry.summary&&!repo.description)warnings.push(name+' — add a GitHub description or a card summary.');
    if(!entry.technology)warnings.push(name+' — no secondary technology configured.');
    const note=['Problem','Implementation','Trade-off','Next step'].map(k=>fields[k]);
    if(current&&fields.Source&&sourcePath.test(fields.Source)&&fields.Question&&note.every(Boolean)){
      entry.note=[name,fields.Question,revision+'/'+fields.Source,...note];
    }else warnings.push(name+' — missing or incomplete engineering note.');
    const section=reports.get(fields.Report);
    const link='https://github.com/'+profile.login+'/'+name+'/blob/'+revision+'/';
    if(current&&fields.Topic&&fields.Result&&fields.Detail&&section?.includes(link)){
      entry.evidence={label:fields['Evidence title']||entry.title,topic:fields.Topic,result:fields.Result,
        detail:fields.Detail,source:fields.Report};
    }else warnings.push(name+' — missing evidence or report for the reviewed revision.');
  }
  const eligible=new Map((profile.repositories||featured).filter(r=>includesProject(r,profile.login)).map(r=>[r.name,r]));
  for(const {name,items} of config.skills){
    const lines=[],covered=new Set();
    for(const line of (config.examples??settings.examples).get(name)||[]){
      const match=line.match(/^- \*\*(.+?)\*\* · \[[^\]]+\]\(https:\/\/github\.com\/Khush-Ojha\/([\w.-]+)\/blob\/([a-f0-9]{40})\/([^)]+)\)/);
      if(!match||!sourcePath.test(match[4])){
        warnings.push(name+' — invalid source example.');
        continue;
      }
      const [,label,repo,revision]=match;
      const skills=label.split(' and ');
      if(!skills.every(skill=>items.includes(skill)))continue;
      // The profile deliberately links its own historical workflow and tests.
      // Comparing those to the profile's auto-generated HEAD would never settle.
      if(repo!==profile.login&&(!eligible.has(repo)||changed(eligible.get(repo),revision))){
        warnings.push(name+' — review the '+label+' example for '+repo+'.');
        continue;
      }
      lines.push(line);
      skills.forEach(skill=>covered.add(skill));
    }
    const missing=items.filter(item=>!covered.has(item));
    if(missing.length)warnings.push(name+' — missing current sources for '+missing.join(', ')+'.');
    if(lines.length&&slug(name))groups.set(name,{slug:slug(name),lines});
  }
  return {projects,groups,warnings};
}

function skillsPage(groups){
  const sections=Array.from(groups,([name,group])=>'## '+name+'\n\n'+group.lines.join('\n'));
  return ['# Skills in practice','Each example links to a specific revision of the code.',...sections,
    '[Reproduce the checks](README.md#reproduce-the-checks)'].join('\n\n')+'\n';
}
module.exports={review,skillsPage};
