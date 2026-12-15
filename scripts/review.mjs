import fs from "node:fs";
const file=process.argv[2]||"data/directory.json", rows=JSON.parse(fs.readFileSync(file));
const ids=new Set(),today=new Date().toISOString().slice(0,10);
for(const r of rows){for(const key of ["id","section","category","title","provider","funding","coverage","deadline","verified","source","apply","details"])if(typeof r[key]!=="string"||!r[key].trim())throw Error("Missing "+key);
if(ids.has(r.id))throw Error("Duplicate "+r.id);ids.add(r.id);
for(const key of ["source","apply","details"])if(!URL.canParse(r[key])||new URL(r[key]).protocol!=="https:")throw Error("Invalid HTTPS URL");
if(!/^\d{4}-\d\d-\d\d$/.test(r.verified)||r.verified>today)throw Error("Invalid review date "+r.id);
const stale=(Date.parse(today)-Date.parse(r.verified))/86400000>90;
console.log(r.id,stale?"Review source again":"Reviewed "+r.verified,/^\d{4}-/.test(r.deadline)&&r.deadline<today?"Past deadline":"");}