import {readFileSync} from "node:fs";
import {openPrograms,parseInstitutionCSV} from "../lib/us-index.mjs";
import assert from "node:assert/strict";
import test from "node:test";
const rows=parseInstitutionCSV(readFileSync(new URL("../public/us-universities.csv",import.meta.url),"utf8"));
const records=JSON.parse(readFileSync(new URL("../data/directory.json",import.meta.url),"utf8"));
test("federal index covers exactly 50 states with unique federal IDs",()=>{
 assert.equal(new Set(rows.map(r=>r.code)).size,50);
 assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
 assert.equal(rows.length,2561);
 assert.equal(rows.filter(r=>r.award==="Graduate degree").length,1905);
 assert.equal(rows.some(r=>r.code==="DC"),false);
 assert.equal(parseInstitutionCSV('unitid,n,c,st,s,c,a,w\n123,"School, East",Town,NY,New York,Public,Graduate degree,https://sample.edu/\n')[0].name,"School, East");
});
test("open status requires program evidence and excludes expired deadlines",()=>{
 const known=new Set(rows.map(r=>r.id));
 for(const r of records.filter(r=>r.admissionVerified))assert.ok(known.has(r.unitid),r.id);
 const now=Date.parse("2026-12-15T15:55:00Z");
 const open=openPrograms(records,now);
 assert.ok(open.has("228769"));
 assert.ok((open.get("174066") || []).every(r=>r.admissionVerified),"a lab opening is not a degree admission status");
 assert.equal(openPrograms(records.filter(r=>!r.admissionVerified),now).size,0);
 assert.equal(open.get("186131").some(x=>x.id==="princeton-econ"),false);
 console.log("Verified-open institutions at validation snapshot:",open.size,"programs:",[...open.values()].flat().length);
});
