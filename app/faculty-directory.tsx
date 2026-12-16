"use client";
import {useState} from "react";
import {forInstitution} from "../lib/faculty-sources.mjs";
type Person={name:string;title:string;email:string|null;phone:string|null;research:string|null;profile:string|null};
export default function FacultyDirectory({country,id}:{country:string,id:string}){
 const ds=forInstitution(country,id);
 const [results,R]=useState<Record<string,{people:Person[];mode:string;verifiedOn?:string}>>({}),[pending,P]=useState(""),[error,E]=useState("");
 async function open(department:string){
  P(department);E("");
  try{const response=await fetch("/api/faculty?department="+encodeURIComponent(department));if(!response.ok)throw Error();const body=await response.json();if(!Array.isArray(body.people))throw Error();R(old=>({...old,[department]:body}));}
  catch{E(department)}finally{P("")}
 }
 if(!ds.length)return <p className="meta">No department connected for live faculty lookup yet.</p>;
 return <section aria-label="Faculty contacts"><h3>Faculty contacts</h3><p className="meta">Published university contacts only. A listing does not confirm supervision, funding or recruitment.</p>{ds.map(d=><div key={d.id}><button disabled={!!pending} type="button" onClick={()=>open(d.id)}>{d.name} · {results[d.id]?"Refresh faculty":"Load faculty"}</button> <a href={d.source}>Official department directory</a>
 {pending===d.id&&<p role="status">Getting faculty from the university…</p>}
 {error===d.id&&<p role="status">Live lookup is unavailable. Open the official directory above.</p>}
 {results[d.id]&&<><p role="status">{results[d.id].people.length} faculty profiles found. {results[d.id].mode==="snapshot"?"Official directory copy checked "+results[d.id].verifiedOn+"; live page temporarily unavailable.":"Loaded from the official directory."} Missing contact details are blank.</p><ul>{results[d.id].people.map(p=><li key={p.name}>{p.profile?<a href={p.profile}>{p.name}</a>:<strong>{p.name}</strong>} · {p.title}<dl><div><dt>Email</dt><dd>{p.email&&<a href={"mailto:"+p.email}>{p.email}</a>}</dd></div><div><dt>Office phone</dt><dd>{p.phone&&<a href={"tel:"+p.phone.replace(/[^+\d]/g,"")}>{p.phone}</a>}</dd></div>{p.research&&<div><dt>Research</dt><dd>{p.research}</dd></div>}</dl></li>)}</ul></>}</div>)}</section>
}
