'use strict';
const {includesProject}=require('./stats.cjs');
const PUBLIC='https://github.com/';
const age=(through,t)=>Math.floor((Date.parse(through)-Date.parse(String(t).slice(0,10)))/86400000);
function selectWork(profile,items){
  const result={},login=profile.login.toLowerCase();
  for(const item of items){
    if(item?.user?.login?.toLowerCase()!==login||!item.pull_request||!item.title?.trim())continue;
    const path=/^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+)\/pull\/([1-9]\d*)$/.exec(item.html_url);
    if(!path)continue;
    const [,owner,name,number]=path,own=owner.toLowerCase()===login;
    const entry={repo:owner+'/'+name,number,title:item.title.replace(/\s+/g,' ').trim(),href:PUBLIC+owner+'/'+name+'/pull/'+number};
    if(own&&!result.current&&item.state==='open'&&profile.repositories.some(r=>r.name===name&&includesProject(r,profile.login))){
      const days=age(profile.through,item.updated_at);
      if(days>=0&&days<=14)result.current=entry;
    }
    if(!own&&!result.collaboration&&item.state==='closed'&&item.pull_request.merged_at){
      result.collaboration=entry;
    }
  }
  return result;
}
async function fetchWork(profile,request=fetch){
  // Public-only search. No workflow token or private results enter the snapshot.
  const search=async filters=>{
    const query='is:public is:pr archived:false author:'+profile.login+' '+filters;
    const url='https://api.github.com/search/issues?'+new URLSearchParams({q:query,sort:'updated',order:'desc',per_page:'25'});
    const response=await request(url,{headers:{'User-Agent':'Public-profile-work'},signal:AbortSignal.timeout(15000),redirect:'error'});
    if(!response.ok)throw Error('Search returned '+response.status);
    const data=await response.json();
    if(!Array.isArray(data.items)||data.incomplete_results)throw Error('Incomplete PR search');
    return data.items;
  };
  const results=await Promise.allSettled([search('is:open user:'+profile.login),search('is:merged -user:'+profile.login)]);
  const items=[];
  for(const r of results){
    if(r.status==='fulfilled')items.push(...r.value);
    else console.warn('Skipping unavailable public PR data:',r.reason.message);
  }
  return selectWork(profile,items);
}
module.exports={selectWork,fetchWork};
