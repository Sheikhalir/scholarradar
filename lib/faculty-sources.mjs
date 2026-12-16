export const departments = Object.freeze([
 {id:"uf-cise",institution:"134130",country:"US",name:"Computer & Information Science & Engineering",source:"https://cise.ufl.edu/people/faculty/"},
 {id:"tsinghua-ac",institution:"4111010003",country:"CN",name:"Computer Science · Advanced Computing faculty",source:"https://ac.cs.tsinghua.edu.cn/faculty.html"},
 {id:"pku-ai",institution:"4111010001",country:"CN",name:"Computer Science · Artificial Intelligence",source:"https://cs.pku.edu.cn/English/Research/Research_Areas/Artificial_Intelligence.htm"},
 {id:"pku-se",institution:"4111010001",country:"CN",name:"Computer Science · Software Engineering",source:"https://cs.pku.edu.cn/English/Research/Research_Areas/Software_Engineering.htm"},
 {id:"stanford-cs",institution:"243744",country:"US",name:"Computer Science faculty",source:"https://www.cs.stanford.edu/people/faculty"}
]);
export const forInstitution=(country,id)=>departments.filter(d=>d.country===country&&d.institution===id);
const tidy=t=>String(t||'').replace(/<[^>]*>/g,' ').replace(/&(?:amp|#38);/gi,'&').replace(/&(?:nbsp|#160);/gi,' ').replace(/\s+/g,' ').trim().slice(0,360);
const group=(s,re)=>tidy(s.match(re)?.[1]);
const profile=(href,d)=>{
 try{const u=new URL(href,d.source);const base=new URL(d.source).hostname.split('.').slice(-(/\.edu\.cn$/.test(new URL(d.source).hostname)?3:2)).join('.');return u.protocol==='https:'&&!u.username&&!u.password&&(u.hostname===base||u.hostname.endsWith('.'+base))?u.href:null}catch{return null}
};
const href=s=>s.match(/<a\b[^>]*?\bhref=["']([^"']+)["']/i)?.[1];
const instEmail=(text,pattern)=>text.replace(/\s*@\s*/g,'@').match(pattern)?.[0]||null;
function structuredFaculty(d,html){
 const pku=d.id==='pku-ai'||d.id==='pku-se';
 const blocks=pku?[...html.slice(html.indexOf('Faculty working in this area:')).matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(x=>x[1]):
 [...html.matchAll(/<div class="su-card__contents">([\s\S]*?)<\/article>/gi)].map(x=>x[1]);
 const found=new Map();
 for(const b of blocks.slice(0,250)){
  let name,title,email,link;
  if(pku){
   const cells=[...b.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(x=>x[1]);if(cells.length!==4)continue;
   name=[tidy(cells[1]),tidy(cells[0])].join(' ').trim();title=tidy(cells[2]);
   link=href(cells[0])||href(cells[1]);
   email=instEmail(tidy(cells[3]),/\b[A-Z0-9._%+-]+@(?:[A-Z0-9-]+\.)*pku\.edu\.cn\b/i);
  }else{
   const m=b.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>([\s\S]*?)(?:<\/div>|$)/i);if(!m)continue;
   name=tidy(m[1]);title=tidy(m[2]);link=href(m[1]);
   email=instEmail(tidy(m[2]),/\b[A-Z0-9._%+-]+@(?:[A-Z0-9-]+\.)*stanford\.edu\b/i);
  }
  if(!name||!/(?:professor|researcher|lecturer|instructor)/i.test(title)||found.has(name))continue;
  found.set(name,{name,title,email,profile:link?profile(link,d):null,phone:null,research:null});
 }
 return [...found.values()].slice(0,100);
}
export function parseFaculty(d,html){
 if(['pku-ai','pku-se','stanford-cs'].includes(d.id))return structuredFaculty(d,html);
 const ts=d.id==='tsinghua-ac';
 if(!ts&&d.id!=='uf-cise')return [];
 const blocks=ts?html.split(/<span class="card-title">/i):html.split(/<div class="cn-list-row cn-list-item vcard individual[^>]*>/i);
 const rows=[], seen=new Set();
 for(const b of blocks.slice(1,151)){
  const anchor=b.match(/^\s*<a\s+href="([^"]+)">([\s\S]*?)<\/a>/i);
  const name=ts?tidy(anchor?.[2]):[
   group(b,/<span class="given-name">([^<]+)/i),group(b,/<span class="family-name">([^<]+)/i)
  ].join(' ').trim();
  const title=ts?group(b,/<strong>([^<]+)<\/strong>/i):group(b,/<span class="title notranslate">([^<]+)/i);
  if(!name||!title||!/professor|lecturer|instructor/i.test(title)||seen.has(name))continue;
  seen.add(name);
  const re=ts?/\b[A-Z0-9._%+-]+@(?:[A-Z0-9-]+\.)*tsinghua\.edu\.cn\b/i:/\b[A-Z0-9._%+-]+@(?:[A-Z0-9-]+\.)*ufl\.edu\b/i;
  const email=b.match(re)?.[0]||null;
  const phone=ts?null:b.match(/cn-phone-number-type-(?:workphone|work|office)[^>]*>\s*<span class="value">([+\d ().-]{7,26})/i)?.[1]?.trim()||null;
  const research=ts?group(b,/Area of Research Interests:\s*(?:<br\s*\/?\s*>\s*)?([\s\S]*?)<\/p>/i):group(b,/(?:Research Interests|Research Areas)\s*:?\s*<br\s*\/?\s*>([\s\S]*?)(?:<\/p>|<\/div>)/i);
  const href=anchor?.[1]||b.match(/<a href="([^"]+)">View Profile<\/a>/i)?.[1];
  rows.push({name,title,email,phone,research:research||null,profile:href?profile(href,d):null});
 }
 return rows.slice(0,100);
}
