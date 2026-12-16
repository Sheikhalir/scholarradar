"use client";
import FacultyDirectory from "./faculty-directory";
import {useEffect,useMemo,useState} from "react";
import records from "../data/directory.json";
import {openPrograms,parseInstitutionCSV} from "../lib/us-index.mjs";
type Institution={id:string;name:string;city:string;code:string;state:string;control:string;award:string;site:string};
const pageSize=40;
export default function USDirectory(){
 const [rows,setRows]=useState<Institution[]>([]),[error,setError]=useState(""),[state,setState]=useState(""),[control,setControl]=useState(""),[search,setSearch]=useState(""),[grad,setGrad]=useState(false),[open,setOpen]=useState(false),[page,setPage]=useState(0),[now,setNow]=useState(Date.now);
 useEffect(()=>{const ctrl=new AbortController();fetch("/us-universities.csv",{signal:ctrl.signal}).then(r=>{if(!r.ok)throw Error();return r.text()}).then(t=>setRows(parseInstitutionCSV(t))).catch(()=>{if(!ctrl.signal.aborted)setError("Directory could not load. Use the CSV download or reload.")});return()=>ctrl.abort()},[]);
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),30000);return()=>clearInterval(timer)},[]);
 const openings=useMemo(()=>openPrograms(records,now),[now]);
 const states=useMemo(()=>[...new Set(rows.map(r=>r.state))],[rows]);
 const visible=useMemo(()=>rows.filter(r=>(!state||r.state===state)&&(!control||r.control===control)&&(!grad||r.award==="Graduate degree")&&(!open||openings.has(r.id))&&(!search||`${r.name} ${r.city} ${r.state} ${r.id}`.toLowerCase().includes(search.trim().toLowerCase()))),[rows,state,control,grad,open,openings,search]);
 const shown=visible.slice(page*pageSize,(page+1)*pageSize);
 return <section aria-label="United States institution directory"><h1>U.S. institution index</h1><p className="intro">College Scorecard, November 2026: operating institutions in all 50 states with a bachelor’s or graduate degree as their highest award. Includes separately reported campuses; excludes DC and territories.</p><p><a href="/us-universities.csv" download>Download all 50 states (CSV)</a> · <a href="https://collegescorecard.ed.gov/data/">Federal data source</a></p>
 <p><strong>Admission status is program-specific.</strong> The index lists schools, not universally open admissions. “Open” is shown only for a program checked against its official admissions page. “Not verified” does not mean closed.</p>
 <div className="filters"><label>State<select value={state} onChange={e=>{setState(e.target.value);setPage(0)}}><option value="">All 50 states</option>{states.map(s=><option key={s}>{s}</option>)}</select></label>
 <label>Institution or city<input type="search" value={search} onChange={e=>{setSearch(e.target.value);setPage(0)}}/></label>
 <label>Institution type<select value={control} onChange={e=>{setControl(e.target.value);setPage(0)}}><option value="">All types</option><option>Public</option><option>Private nonprofit</option><option>Private for-profit</option></select></label></div>
 <div className="tools"><label><input type="checkbox" checked={grad} onChange={e=>{setGrad(e.target.checked);setPage(0)}}/> Graduate-degree institutions only</label><label><input type="checkbox" checked={open} onChange={e=>{setOpen(e.target.checked);setPage(0)}}/> Verified open graduate admissions only</label></div>
 {error?<p role="alert">{error}</p>:rows.length?<><p role="status">{visible.length.toLocaleString("en-US")} institutions shown by these filters · {openings.size} institutions with a verified open graduate program across the catalog</p><div className="university-list">{shown.map(r=><details key={r.id}><summary><strong>{r.name}</strong> · {r.city}, {r.code} · {openings.has(r.id)?"Verified open program":"Admission status not verified"}</summary><p>{r.control} · Highest award: {r.award} · Federal ID {r.id}{r.site&&<> · <a href={r.site}>Institution website</a></>}</p><FacultyDirectory country="US" id={r.id}/>{(openings.get(r.id)||[]).map((p:{id:string;title:string;deadline:string;source:string;funding:string})=><p key={p.id}><a href={p.source}>{p.title}</a> · {p.deadline} · {p.funding}</p>)}</details>)}</div>
 {visible.length>pageSize&&<div className="tools"><button disabled={!page} onClick={()=>setPage(page-1)}>Previous</button><span>Page {page+1} of {Math.ceil(visible.length/pageSize)}</span><button disabled={(page+1)*pageSize>=visible.length} onClick={()=>setPage(page+1)}>Next</button></div>}</>:<p role="status">Loading the federal directory…</p>}</section>
}
