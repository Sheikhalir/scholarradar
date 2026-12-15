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
