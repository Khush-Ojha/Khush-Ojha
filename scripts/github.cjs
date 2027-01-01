'use strict';
const {includesProject}=require('./stats.cjs');

const query=`query Profile($login: String!, $after: String, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    login bio location avatarUrl twitterUsername
    followers { totalCount }
    socialAccounts(first: 10) { nodes { url } }
    pinnedItems(first: 6, types: [REPOSITORY]) {
      nodes { ... on Repository { name owner {login} } }
    }
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar { weeks { contributionDays { date contributionCount } } }
    }
    repositories(first: 40, after: $after, privacy: PUBLIC, ownerAffiliations: [OWNER],
      orderBy: {field: NAME, direction: ASC}) {
      totalCount pageInfo { hasNextPage endCursor }
      nodes {
        name description pushedAt isArchived isPrivate isFork stargazerCount forkCount
        defaultBranchRef { target { oid } }
        primaryLanguage { name }
        languages(first: 100, orderBy: {field: SIZE, direction: DESC}) {
          totalCount edges { size node { name } }
        }
      }
    }
  }
}`;

function avatarType(b) {
  if(b.length>2000000)throw Error('Avatar too large');
  if(b.length<12)throw Error('Incomplete avatar');
  if(b[0]===255 && b[1]===216 && b[2]===255)return 'image/jpeg';
  if(b.readUInt32BE(0)===0x89504e47)return 'image/png';
  if(b.toString('ascii',0,3)==='GIF')return 'image/gif';
  if(b.toString('ascii',8,12)==='WEBP')return 'image/webp';
  throw Error('Unsupported avatar format');
}
function contacts(urls){
  const result=new Map();
  for(const url of urls){
    if(!URL.canParse(url))continue;
    const u=new URL(url);
    if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.port)continue;
    const host=u.hostname.replace(/^www\./,'');
    if(host==='linkedin.com' && /^\/in\/[a-z\d._%-]+\/?$/i.test(u.pathname))
      result.set('LinkedIn','https://www.linkedin.com'+u.pathname.replace(/\/$/,''));
    if(['twitter.com','x.com'].includes(host)&&/^\/[a-zA-Z0-9_]+\/?$/.test(u.pathname))
      result.set('X','https://x.com'+u.pathname.replace(/\/$/,''));
  }
  return ['LinkedIn','X'].filter(name=>result.has(name)).map(name=>[name,result.get(name)]);
}
async function collect(login,token,{request=fetch,now=new Date()}={}){
  if(!token)throw Error('Set GITHUB_TOKEN for an online refresh, or run node scripts/build.cjs for the saved data.');
  const to=now.toISOString(),through=to.slice(0,10);
  const from=new Date(Date.UTC(now.getUTCFullYear(),0,1)).toISOString();
  const repositories=[];
  let after=null,user;
  do{
    const result=await request('https://api.github.com/graphql',{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(35000),
      headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','User-Agent':'Profile-circuit'},
      body:JSON.stringify({query,variables:{login,from,to,after}})
    });
    if(!result.ok)throw Error('GitHub returned '+result.status);
    const payload=await result.json();
    if(payload.errors?.length)throw Error(payload.errors.map(e=>e.message).join(' / '));
    const u=payload.data?.user;
    if(u?.login?.toLowerCase()!==login.toLowerCase())throw Error('Missing GitHub user');
    user??=u;
    const page=u.repositories;
    for(const r of page.nodes){
      if(!includesProject(r,login))continue;
      const lang=r.languages;
      if(!lang||lang.totalCount!==lang.edges.length)throw Error('Incomplete language data for '+r.name);
      repositories.push({
        name:r.name,head:r.defaultBranchRef?.target?.oid||null,description:r.description||'',language:r.primaryLanguage?.name||'',
        pushedAt:r.pushedAt,stars:r.stargazerCount,forks:r.forkCount,
        languages:Object.fromEntries(lang.edges.map(e=>[e.node.name,e.size]))
      });
    }
    if(page.pageInfo.hasNextPage && (!page.pageInfo.endCursor || page.pageInfo.endCursor===after))
      throw Error('Incomplete repository list');
    after=page.pageInfo.hasNextPage?page.pageInfo.endCursor:null;
  }while(after);
  const accounts=user.socialAccounts.nodes.map(s=>s.url);
  if(user.twitterUsername)accounts.push('https://x.com/'+user.twitterUsername);
  const days=user.contributionsCollection.contributionCalendar.weeks
    .flatMap(w=>w.contributionDays).filter(d=>d.date>=from.slice(0,10)&&d.date<=through);
  const elapsed=1+(Date.parse(through)-Date.parse(from))/86400000;
  if(new Set(days.map(d=>d.date)).size!==elapsed)throw Error('Incomplete contribution history');
  const profile={
    login:user.login,bio:user.bio||'',location:user.location||'',
    publicRepos:user.repositories.totalCount,followers:user.followers.totalCount,
    socials:contacts(accounts).map(([,link])=>link),
    pinned:user.pinnedItems.nodes.filter(r=>r.owner.login===user.login).map(r=>r.name),
    repositories:repositories.sort((a,b)=>(b.pushedAt||'').localeCompare(a.pushedAt||'')),
    through,contributions:Object.fromEntries(days.filter(d=>d.contributionCount>0).map(d=>[d.date,d.contributionCount]))
  };
  const url=new URL(user.avatarUrl);
  if(url.origin!=='https://avatars.githubusercontent.com')throw Error('Unexpected avatar origin');
  // Avatar requests carry no GitHub credentials.
  const response=await request(url,{signal:AbortSignal.timeout(30000),redirect:'error'});
  if(!response.ok)throw Error('Could not refresh the public avatar');
  const avatar=Buffer.from(await response.arrayBuffer());
  avatarType(avatar);
  return {profile,avatar};
}
module.exports={collect,avatarType,contacts};
