import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rankProfile} from '../lib/profile-match.mjs';
import {departments,forInstitution,parseFaculty} from '../lib/faculty-sources.mjs';
const now=Date.parse('2026-12-16T03:00:00Z');
const p={degree:'Master’s',prior:'Bachelor’s',discipline:'Computing & Technology',subject:'Machine Learning',destination:'China',gpa:'2.81',citizenship:'Pakistan'};
const base={id:'a',section:'Graduate Funding',category:'Master’s',title:'Computer science',programs:['Machine Learning'],disciplines:['Computing & Technology'],country:'China',window:'Open',funding:'Competitive scholarship'};
test('profile fit prioritizes open listings without treating missing thresholds as passed',()=>{
 const rows=rankProfile([base,{...base,id:'b',funding:'Funded PhD opening',eligibility:{minimumGpa4:3}},{...base,id:'c',window:'Closed'},{...base,id:'d',country:'Canada'}],p,now);
 assert.deepEqual(rows.map(x=>x.r.id),['a','b','c']);
 assert.equal(rows[0].tier,0);assert.equal(rows[1].tier,3);assert.ok(rows[1].reasons[0].includes('below'));
 assert.equal(rankProfile([{...base,eligibility:{minimumGpa4:3}}],{...p,gpa:''},now)[0].tier,4);
});
test('only registered departments are accessible, and parser drops off-domain profile and personal contact',()=>{
 assert.equal(forInstitution('CN','4111010003')[0].id,'tsinghua-ac');
 assert.deepEqual(forInstitution('CN','134130'),[]);
 const [person]=parseFaculty(departments[1],'<span class="card-title"><a href="https://other.test/p">Jane Doe</a></span><p><strong>Professor</strong><br>Email: person@gmail.com; work@tsinghua.edu.cn<br>Area of Research Interests:<br>Machine Learning</p>');
 assert.equal(person.name,'Jane Doe');assert.equal(person.email,'work@tsinghua.edu.cn');assert.equal(person.profile,null);assert.equal(person.research,'Machine Learning');
 const [uf]=parseFaculty(departments[0],'<div class="cn-list-row cn-list-item vcard individual item"><span class="given-name">A</span><span class="family-name">Smith</span><span class="title notranslate">Assistant Professor</span><span class="tel cn-phone-number-type-homephone"><span class="value">555-123-4567</span></span>');
 assert.equal(uf.phone,null);
});

test('faculty snapshots match institution IDs and retain only official contact domains', async()=>{
 const {readFileSync}=await import('node:fs');
 const rows=JSON.parse(readFileSync('data/faculty-snapshot.json','utf8'));
 for(const d of departments){
  const index=readFileSync(d.country==='US'?'public/us-universities.csv':'public/china-universities-en.csv','utf8');
  assert.ok(index.includes('\n'+d.institution+','));
  const entries=rows[d.id].people;
  assert.ok(entries.length >= 10);
  assert.equal(new Set(entries.map(p=>p.name)).size,entries.length);
  const campus=new URL(d.source).hostname.split('.').slice(d.country==='US'?-2:-3).join('.');
  for(const p of entries){
   if(p.profile){const u=new URL(p.profile);assert.equal(u.protocol,'https:');assert.ok(u.hostname===campus||u.hostname.endsWith('.'+campus));}
   if(p.email){const host=p.email.toLowerCase().split('@')[1];assert.ok(host===campus||host.endsWith('.'+campus));}
  }
 }
 const pku=departments.find(x=>x.id==='pku-ai');
 const sample='<p>Faculty working in this area:</p><table><tr><td><a href="/info/1.htm">Zhang</a></td><td>Mei</td><td>Professor</td><td>personal@gmail.com</td></tr></table>';
 const [p]=parseFaculty(pku,sample);
 assert.equal(p.email,null);assert.equal(p.name,'Mei Zhang');assert.equal(p.profile,'https://cs.pku.edu.cn/info/1.htm');
});

test('reviewed CSU, UMSL and Minnesota prerequisites prevent premature priority',async()=>{
 const {readFileSync}=await import('node:fs');
 const data=JSON.parse(readFileSync('data/directory.json','utf8'));
 const profile={...p,destination:'United States'};
 const at=Date.parse('2026-12-15T18:00:00Z');
 const get=(profile,id)=>rankProfile(data,profile,at).find(x=>x.r.id===id);
 const csu=get(profile,'csu-fort-collins-cs-ms');
 assert.equal(csu.tier,4);
 assert.match(csu.reasons[0],/before paying/);
 assert.notEqual(get({...profile,gpa:'3.25'},csu.r.id).tier,4);
 const umsl=get(profile,'umsl-computer-science-ms');
 assert.equal(umsl.tier,4);
 assert.match(umsl.reasons[0],/exception band/);
 assert.match(get({...profile,gpa:'1.00'},umsl.r.id).reasons[0],/Below the published exception band/);
 assert.match(umsl.fundingTiming,/No Fall 2027 appointment/);
 assert.equal(get({...profile,degree:'PhD'},'umn-data').tier,4);
});
