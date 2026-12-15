import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {csvRows,parseChinaCSV} from '../lib/china-index.mjs';
test('International indexes retain distinct institution IDs and locations',()=>{
 for(const [key,ids,locations] of [['ca',98,156],['nl',54,54],['au',42,145],['nz',8,8]]){
  const d=csvRows(readFileSync(`public/${key}-universities.csv`,'utf8'));assert.equal(d.shift()[0].replace(/^\uFEFF/,''),'institution_id');
  assert.equal(d.length,locations);assert.equal(new Set(d.map(r=>r[0])).size,ids);
  assert.ok(d.every(r=>r.length===7&&r.slice(0,4).every(Boolean)));
 }
});
test('Every official China institution has English-display fields and a searchable Chinese original',()=>{
 const old=parseChinaCSV(readFileSync('public/china-universities.csv','utf8')),d=parseChinaCSV(readFileSync('public/china-universities-en.csv','utf8'));
 assert.deepEqual(d.map(r=>r.id),old.map(r=>r.id));assert.equal(d.length,2952);
 assert.ok(d.every(r=>r.nameEn&&r.nameStatus&&r.cityEn&&r.provinceEn&&r.authorityEn&&r.name));
 assert.equal(d.find(x=>x.id==='4111010001').nameEn,'Peking University');
 assert.equal(new Set(d.map(x=>x.provinceEn)).size,31);
 const a=JSON.parse(readFileSync('data/china-admissions.json','utf8'));
 assert.ok(a.every(r=>r.degrees.length&&r.degrees.every(k=>['Master’s','PhD'].includes(k))));
});
test('International admission links match live directory IDs and honor window boundaries',async()=>{
 const {internationalAdmissionState:state}=await import('../lib/international-admissions.mjs');
 const records=JSON.parse(readFileSync('data/international-admissions.json','utf8'));
 assert.equal(records.length,11);
 assert.equal(new Set(records.map(r=>r.source)).size,records.length);
 for(const r of records){
  assert.ok(csvRows(readFileSync(`public/${r.key}-universities.csv`,'utf8')).some(x=>x[0]===r.id));
  assert.ok(r.source.startsWith('https://') && r.funding && r.verifiedOn);
  assert.equal(state(r,Date.parse('2026-12-15T19:10:00Z')),r.end?'Open':'Rolling');
  if(r.end) assert.equal(state(r,Date.parse(r.end)),'Closed');
 }
 assert.equal(state({opens:'2027-01-01T00:00:00Z',end:null},Date.parse('2026-12-15')),'Upcoming');
});
