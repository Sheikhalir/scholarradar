export const departments = Object.freeze([
 {id:"uf-cise",institution:"134130",country:"US",name:"Computer & Information Science & Engineering",source:"https://cise.ufl.edu/people/faculty/"},
 {id:"tsinghua-ac",institution:"4111010003",country:"CN",name:"Computer Science · Advanced Computing faculty",source:"https://ac.cs.tsinghua.edu.cn/faculty.html"}
]);
export const forInstitution=(country,id)=>departments.filter(d=>d.country===country&&d.institution===id);
const tidy=t=>String(t||'').replace(/<[^>]*>/g,' ').replace(/&(?:amp|#38);/gi,'&').replace(/&(?:nbsp|#160);/gi,' ').replace(/\s+/g,' ').trim().slice(0,360);
const group=(s,re)=>tidy(s.match(re)?.[1]);
const profile=(href,d)=>{
 try{const u=new URL(href,d.source);const base=d.country==='US'?'ufl.edu':'tsinghua.edu.cn';return u.protocol==='https:'&&!u.username&&!u.password&&(u.hostname===base||u.hostname.endsWith('.'+base))?u.href:null}catch{return null}
};
export function parseFaculty(d,html){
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
