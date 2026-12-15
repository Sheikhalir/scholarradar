import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {parseChinaCSV,chinaWindow} from '../lib/china-index.mjs';
const rows=parseChinaCSV(readFileSync('public/china-universities.csv','utf8')), a=JSON.parse(readFileSync('data/china-admissions.json','utf8'));
test('China roster reconciliation with ministry totals',()=>{
 assert.equal(rows.length,2952); assert.equal(new Set(rows.map(r=>r.id)).size,2952);
 assert.equal(new Set(rows.map(r=>r.province)).size,31); assert.equal(new Set(rows.map(r=>r.city)).size,346);
 assert.equal(rows.filter(r=>r.level==='本科').length,1412);
 assert.equal(rows.find(r=>r.id==='4111010001').city,'北京市');
});
test('Admissions join to official institution IDs and transition on published dates',()=>{
 const ids=new Set(rows.map(r=>r.id));
 for(const p of a){assert.ok(ids.has(p.school));assert.ok(new URL(p.source).hostname.endsWith('.edu.cn'));assert.match(p.closeDate,/^\d{4}-\d{2}-\d{2}$/);}
 const p=a.find(p=>p.id==='sustech-cse-r2');
 assert.equal(chinaWindow(p,Date.parse('2026-12-15T18:00:00Z')),'Upcoming');
 assert.equal(chinaWindow(p,Date.parse('2027-03-01T00:00:00+08:00')),'Open');
 assert.equal(chinaWindow(p,Date.parse('2027-04-19T00:00:00+08:00')),'Closed');
 assert.equal(a.filter(p=>chinaWindow(p,Date.parse('2026-12-15T18:00:00Z'))==='Open').length,13);
});
