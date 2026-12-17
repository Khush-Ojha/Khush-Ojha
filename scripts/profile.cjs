'use strict';
const fs=require('node:fs');
const path=require('node:path');
function parseProfile(source){
  const sections=new Map();
  for(const block of source.split(/^## /m).slice(1)){
    const [key,...lines]=block.split(/\r?\n/);
    sections.set(key.trim(),lines.join('\n').trim());
  }
  const paragraph=key=>(sections.get(key)||'').replace(/\s+/g,' ');
  const skills=(sections.get('Engine specifications')||'').split('\n').filter(Boolean).map(row=>{
    const fields=row.replace(/^-\s*/,'').split('|').map(s=>s.trim());
    if(fields.length!==2||!fields[0]||!fields[1])throw Error('Use - Group | Skill, Skill in scripts/profile.md');
    return {name:fields[0],items:fields[1].split(',').map(s=>s.trim()).filter(Boolean)};
  });
  function groups(key){
    const result=new Map();
    for(const block of (sections.get(key)||'').split(/^### /m).slice(1)){
      const [heading,...rows]=block.split(/\r?\n/);
      const name=heading.trim();
      if(!name||result.has(name))throw Error('Empty or duplicate heading in '+key);
      result.set(name,rows.map(r=>r.trim()).filter(Boolean));
    }
    return result;
  }
  const projects=new Map();
  for(const [name,rows] of groups('Projects')){
    const fields=Object.create(null);
    for(const line of rows){
      const field=line.match(/^- ([^|]+)\|(.+)$/);
      if(!field||field[1].trim() in fields)throw Error('Check the project fields for '+name);
      fields[field[1].trim()]=field[2].trim();
    }
    projects.set(name,fields);
  }
  return {projects,examples:groups('Source examples'),availability:paragraph('Availability'),role:paragraph('Role'),intro:paragraph('Introduction'),location:paragraph('Location'),workStyle:paragraph('Work preferences'),skills};
}
const settings=parseProfile(fs.readFileSync(path.join(__dirname,'profile.md'),'utf8'));
module.exports={parseProfile,settings};
