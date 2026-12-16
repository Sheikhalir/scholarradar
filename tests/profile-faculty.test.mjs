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
 assert.equal(rankProfile([{...base,eligibility:{minimumGpa4:3}}],{...p,gpa:''},now)[0].reasons.length,0);
});
test('only registered departments are accessible, and parser drops off-domain profile and personal contact',()=>{
 assert.equal(forInstitution('CN','4111010003')[0].id,'tsinghua-ac');
 assert.deepEqual(forInstitution('CN','134130'),[]);
 const [person]=parseFaculty(departments[1],'<span class="card-title"><a href="https://other.test/p">Jane Doe</a></span><p><strong>Professor</strong><br>Email: person@gmail.com; work@tsinghua.edu.cn<br>Area of Research Interests:<br>Machine Learning</p>');
 assert.equal(person.name,'Jane Doe');assert.equal(person.email,'work@tsinghua.edu.cn');assert.equal(person.profile,null);assert.equal(person.research,'Machine Learning');
 const [uf]=parseFaculty(departments[0],'<div class="cn-list-row cn-list-item vcard individual item"><span class="given-name">A</span><span class="family-name">Smith</span><span class="title notranslate">Assistant Professor</span><span class="tel cn-phone-number-type-homephone"><span class="value">555-123-4567</span></span>');
 assert.equal(uf.phone,null);
});
