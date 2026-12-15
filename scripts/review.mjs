import fs from "node:fs";
import {socialURL} from "../lib/discovery.mjs";
import {countries,disciplines} from "../lib/browse.mjs";
const file=process.argv[2]||"data/directory.json", rows=JSON.parse(fs.readFileSync(file));
const ids=new Set(),today=new Date().toISOString().slice(0,10);
for(const r of rows){for(const key of ["id","section","category","title","provider","funding","coverage","deadline","verified","source","apply","details"])if(typeof r[key]!=="string"||!r[key].trim())throw Error("Missing "+key);
if(!Array.isArray(r.disciplines)||!r.disciplines.length||r.disciplines.some(d=>!disciplines.includes(d)))throw Error("Unknown discipline "+r.id);
if(!["Open","Closed","Rolling","Not announced"].includes(r.window))throw Error("Invalid application state "+r.id);
for(const key of ["opensAt","closesAt"])if(r[key]&&(!/(Z|[+-]\d{2}:\d{2})$/.test(r[key])||!Number.isFinite(Date.parse(r[key]))))throw Error("Invalid instant "+r.id);
if(r.section==="Graduate Funding"&&!countries.includes(r.country))throw Error("Invalid catalog country "+r.id);
if(!Array.isArray(r.social)||r.social.some(u=>!socialURL(u)))throw Error("Invalid social evidence "+r.id);
if(r.university&&(!r.region||!Array.isArray(r.programs)||!r.programs.length||r.programs.some(p=>typeof p!=="string"||p.trim()!==p||!p)))throw Error("University record missing region or program tags "+r.id);
if(ids.has(r.id))throw Error("Duplicate "+r.id);ids.add(r.id);
for(const key of ["source","apply","details"])if(!URL.canParse(r[key])||new URL(r[key]).protocol!=="https:")throw Error("Invalid HTTPS URL");
if(!/^\d{4}-\d\d-\d\d$/.test(r.verified)||r.verified>today)throw Error("Invalid review date "+r.id);
const stale=(Date.parse(today)-Date.parse(r.verified))/86400000>90;
console.log(r.id,stale?"Review source again":"Reviewed "+r.verified,r.closingDate&&r.closingDate<today?"Past deadline":"");}