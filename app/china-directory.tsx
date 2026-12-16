"use client";
import FacultyDirectory from "./faculty-directory";
import {useEffect,useMemo,useState} from "react";
import {parseChinaCSV,chinaWindow} from "../lib/china-index.mjs";
import admissions from "../data/china-admissions.json";
type Row=ReturnType<typeof parseChinaCSV>[number];
const count=40;
export default function ChinaDirectory(){
 const [rows,R]=useState<Row[]>([]),[error,E]=useState(false),[province,P]=useState(""),[city,C]=useState(""),[query,Q]=useState(""),[bachelor,B]=useState(true),[only,O]=useState(false),[degree,D]=useState(""),[page,N]=useState(0),[now,T]=useState(Date.now);
 useEffect(()=>{const a=new AbortController();fetch("/china-universities-en.csv",{signal:a.signal}).then(r=>{if(!r.ok)throw Error();return r.text()}).then(t=>R(parseChinaCSV(t))).catch(()=>{if(!a.signal.aborted)E(true)});return()=>a.abort()},[]);
 useEffect(()=>{const t=setInterval(()=>T(Date.now()),30000);return()=>clearInterval(t)},[]);
 const programs=useMemo(()=>{const m=new Map<string,typeof admissions>();for(const a of admissions)m.set(a.school,[...(m.get(a.school)||[]),a]);return m},[]);
 const provinces=[...new Set(rows.map(r=>r.provinceEn||r.province))];
 const cities=[...new Set(rows.filter(r=>!province||(r.provinceEn||r.province)===province).map(r=>r.cityEn||r.city))].sort((a,b)=>a.localeCompare(b,"en"));
 const alias=(r:Row)=>r.nameEn||programs.get(r.id)?.[0]?.name||r.name;
 const entries=(id:string)=>programs.get(id)?.filter(p=>!degree||p.degrees.includes(degree))||[];
 const hasOpen=(id:string)=>entries(id).some(p=>chinaWindow(p,now)==="Open");
 const list=rows.filter(r=>(!bachelor||r.level==="本科")&&(!province||(r.provinceEn||r.province)===province)&&(!city||(r.cityEn||r.city)===city)&&(!only||hasOpen(r.id))&&(!degree||entries(r.id).length>0)&&(!query||`${r.name} ${alias(r)} ${r.city} ${r.cityEn} ${r.province} ${r.provinceEn} ${r.id}`.toLowerCase().includes(query.trim().toLowerCase())));
 return <section aria-label="Mainland China institution directory"><h1>China institution index</h1><p className="intro">Ministry of Education, June 17, 2026: 2,952 regular higher-education institutions across 31 mainland divisions. Includes 1,412 bachelor’s-level institutions and 1,540 vocational colleges. The source excludes Hong Kong, Macao, Taiwan and the separate adult-education registry.</p>
 <p><a href="/china-universities-en.csv" download>Download the full city directory (CSV)</a> · <a href="https://www.moe.gov.cn/jyb_xxgk/s5743/s5744/A03/202606/t20260618_1441074.html">Ministry source</a></p>
 <p>English names are provided where referenced; other institution names are romanized with an English institution type where possible. Original Chinese names are retained. Verified international graduate rounds are separate. Not verified does not mean closed. A funding deadline may be earlier than the admission deadline.</p>
 <div className="filters"><label>Province / region<select value={province} onChange={e=>{P(e.target.value);C("");N(0)}}><option value="">All regions</option>{provinces.map(s=><option key={s}>{s}</option>)}</select></label><label>City / locality<select value={city} onChange={e=>{C(e.target.value);N(0)}}><option value="">All cities</option>{cities.map(s=><option key={s}>{s}</option>)}</select></label><label>Institution, city or ID<input type="search" value={query} onChange={e=>{Q(e.target.value);N(0)}}/></label><label>Reviewed degree<select value={degree} onChange={e=>{D(e.target.value);N(0)}}><option value="">All reviewed degrees</option><option>Master’s</option><option>PhD</option></select></label></div>
 <div className="tools"><label><input type="checkbox" checked={bachelor} onChange={e=>{B(e.target.checked);N(0)}}/> Bachelor’s-level only</label><label><input type="checkbox" checked={only} onChange={e=>{O(e.target.checked);N(0)}}/> Verified open graduate admissions only</label></div>
 {error?<p role="alert">Could not load the directory. Try the CSV link.</p>:!rows.length?<p role="status">Loading official institution list…</p>:<><p role="status">{list.length.toLocaleString("en-US")} institutions match · {rows.filter(r=>hasOpen(r.id)).length} institutions with verified open graduate rounds</p><div className="university-list">{list.slice(page*count,(page+1)*count).map(r=><details key={r.id}><summary><strong>{alias(r)}</strong> · {r.cityEn||r.city} · {hasOpen(r.id)?"Verified open round":programs.has(r.id)?"See reviewed rounds":"Admission status not verified"}</summary><p lang="zh">{r.name}</p><p>{r.nameStatus} · {r.provinceEn||r.province} · {r.authorityEn||r.authority} · {r.level==="本科"?"Bachelor’s level":"Vocational college"} · MOE ID {r.id}{r.noteEn?" · "+r.noteEn:""}</p><FacultyDirectory country="CN" id={r.id}/>{entries(r.id).map(x=><p key={x.id}><a href={x.source}>{x.title}</a> · {x.degrees.join(" / ")} · {chinaWindow(x,now)} · Closes {x.closeDate} (China time; see source for cutoff hour). {x.funding}</p>)}</details>)}</div>
 {list.length>count&&<div className="tools"><button disabled={!page} onClick={()=>N(page-1)}>Previous</button><span>Page {page+1} of {Math.ceil(list.length/count)}</span><button disabled={(page+1)*count>=list.length} onClick={()=>N(page+1)}>Next</button></div>}</>}
 </section>
}
