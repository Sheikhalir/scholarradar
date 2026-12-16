"use client";
import {useEffect,useState} from "react";
import records from "../data/directory.json";
import {disciplines} from "../lib/browse.mjs";
import {rankProfile} from "../lib/profile-match.mjs";
const initial={degree:"Master’s", prior:"", discipline:"", subject:"", destination:"",citizenship:"",gpa:""};
type Profile=typeof initial;
const key="scholarradar-match-profile-v1";
const constraints:Record<string,object>={
 "iowa-cs-phd":{minimumGpa4:3},
 "hust-cup-ms":{minimumGpa4:3},
 "hust-cup-phd":{minimumGpa4:3,priorDegree:"Master’s"},
 "csu-cs-silk-road":{eligibleLeadCitizenship:"Pakistan"},
};
const reviewed=records.map(r=>({...r,eligibility:constraints[r.id]}));
const places=[...new Set(reviewed.filter(x=>x.section==="Graduate Funding").map(r=>r.country))].sort();
const subjects=[...new Set(reviewed.flatMap(r=>"programs" in r?r.programs||[]:[]))].sort();
export default function ProfileMatch(){
 const [form,F]=useState<Profile>(initial),[used,U]=useState<Profile|null>(null),[remember,M]=useState(false),[note,N]=useState("");
 useEffect(()=>{try{const saved=localStorage.getItem(key);if(saved){const p=JSON.parse(saved);const safe={...initial};for(const k of Object.keys(initial) as (keyof Profile)[])if(typeof p[k]==="string")safe[k]=p[k].slice(0,120);F(safe);M(true)}}catch{}},[]);
 const change=(k:keyof Profile,v:string)=>F(p=>({...p,[k]:v}));
 const results=used?rankProfile(reviewed,used):[];
 function clear(){try{localStorage.removeItem(key)}catch{}F(initial);U(null);M(false);N("Profile cleared on this device.")}
 return <section aria-labelledby="match-heading"><h1 id="match-heading">Profile & scholarship match</h1><p className="intro">Prioritize reviewed opportunities by degree, subject, funding and application timing. A fit percentage is a ranking aid, not an admissions or scholarship probability.</p>
 <form onSubmit={e=>{e.preventDefault();U({...form});try{if(remember)localStorage.setItem(key,JSON.stringify(form));else localStorage.removeItem(key);N("")}catch{N("This browser could not save your profile.")}}}>
 <div className="filters">
 <label>Target degree<select value={form.degree} onChange={e=>change("degree",e.target.value)}><option>Master’s</option><option>PhD</option></select></label>
 <label>Highest completed degree<select value={form.prior} onChange={e=>change("prior",e.target.value)}><option value="">Not specified</option><option>Bachelor’s</option><option>Master’s</option><option>PhD</option></select></label>
 <label>Discipline<select value={form.discipline} onChange={e=>change("discipline",e.target.value)}><option value="">Any discipline</option>{disciplines.map(d=><option key={d}>{d}</option>)}</select></label>
 <label>Subject or research interest<input value={form.subject} maxLength={100} list="match-subjects" onChange={e=>change("subject",e.target.value)}/><datalist id="match-subjects">{subjects.map(s=><option key={s} value={s}/>)}</datalist></label>
 <label>Study destination<select value={form.destination} onChange={e=>change("destination",e.target.value)}><option value="">Any reviewed country</option>{places.map(c=><option key={c}>{c}</option>)}</select></label>
 <label>Citizenship (optional)<input value={form.citizenship} maxLength={100} onChange={e=>change("citizenship",e.target.value)}/></label>
 <label>GPA out of 4.0 (optional)<input type="number" min="0" max="4" step="0.01" value={form.gpa} onChange={e=>change("gpa",e.target.value)}/></label>
 </div><div className="tools"><button type="submit">Find my matches</button><button type="button" onClick={clear}>Clear profile</button><label><input type="checkbox" checked={remember} onChange={e=>{M(e.target.checked);if(!e.target.checked)try{localStorage.removeItem(key)}catch{}}}/> Remember on this device</label></div>
 <p className="meta">No name or documents needed. Information stays in this browser and is not sent to universities.</p></form>{note&&<p role="status">{note}</p>}
 {used&&<div className="university-list" aria-label="Ranked opportunities"><p role="status">{results.length} reviewed matches. Unverified requirements are not counted as met.</p>
 {!results.length&&<p>Try a broader discipline, subject or country.</p>}
 {results.map(({r,status,score,tier,reasons,matchesSubject,fitField},i)=><article key={r.id}><div className="meta">#{i+1} · {["Review first","Prepare for opening","Confirm dates","Check eligibility or closed"][tier]} · {score}% profile fit</div><h2>{r.title}</h2><p>{r.provider} · {r.country} · {r.category}</p><p>{status} · {r.funding} · {r.deadline}</p>{(matchesSubject||fitField)&&<p className="meta">{matchesSubject?"Subject match":"Discipline match"}</p>}{reasons.map((s:string)=><p key={s}>{s}</p>)}<details><summary>Eligibility and funding details</summary><p>{r.academic||"Academic requirements not verified."}</p>{r.technical&&<p>{r.technical}</p>}<p>{r.coverage}</p>{r.remaining&&<p>Remaining costs: {r.remaining}</p>}</details><p><a href={r.source}>Official source</a> · <a href={r.apply||r.source}>Application page</a></p></article>)}</div>}
 </section>
}
