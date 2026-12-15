'use strict';
const {includesProject,xml}=require('./stats.cjs');
// Link to the exact revisions that demonstrate each decision.
const notes=[
  ['DNS-Resolver','When a cached answer expires','4ec55ce5ef533d0367ef6d4e6bc3d88d303185c8/main.go#L24-L44',
    'A cached IPv4 address can go stale. I store the first answer with a deadline based on its TTL and treat expired entries as misses. This keeps expiry checks in the lookup path.',
    'The CLI exits after one domain, so separate runs cannot share the cache. I’d support multiple queries per process and test reuse across lookups.'],
  ['Load-Balancer','When a server drops out','7ed1893770a2b18a73bcc4556dca15ea51652193/main.go#L51-L124',
    'A backend can fail while requests are in flight. The proxy returns HTTP 503 for the failed request, marks the backend down and skips it on later selections. A read/write lock guards the health flag.',
    'A TCP connection can succeed while the application is unhealthy. I’d check an HTTP readiness endpoint before sending traffic back.'],
  ['Mini-ORM','What TypeScript can’t check at runtime','ef86532d789bc37e9445d1debbe56e18b857c872/src/validation.ts#L3-L25',
    'TypeScript infers record fields from the schema, but incoming data can bypass the compiler. I validate required fields and types before writes, including whether a Date has a valid timestamp.',
    'JSON can turn a Date into a string on reload. I’d restore dates from the schema and add a save-and-reload test.'],
  ['Go-Key-Value','What survives a restart','e90404608a874d9aef6bba4ebf67f64a47b6e3aa/main.go#L61-L93',
    'An in-memory map loses data on restart. I append writes to a log and replay them in order before accepting connections, so the last write for each key wins.',
    'Replay currently makes temporary keys permanent. I’d store absolute expiry times and skip keys whose deadlines have passed.']
];
function engineeringNotes(profile,featured){
  if(profile.login.toLowerCase()!=='khush-ojha')return '';
  const entries=featured.filter(r=>includesProject(r,profile.login)).map(r=>notes.find(n=>n[0]===r.name)).filter(Boolean);
  if(!entries.length)return '';
  return '<details>\n<summary><strong>Engineering notes</strong> · Case studies</summary>\n\n'+
    entries.map(([name,label,source,body,next])=>`<h4>${name} · <a href="https://github.com/${profile.login}/${name}/blob/${source}">${xml(label)}</a></h4>\n<p>${xml(body)}</p>\n<p><strong>Trade-off and next step</strong> · ${xml(next)}</p>`).join('\n\n')+
    '\n\n</details>';
}
module.exports={engineeringNotes};
