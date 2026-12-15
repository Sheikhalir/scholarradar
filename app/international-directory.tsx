"use client";
import {useEffect,useState} from "react";
import {csvRows} from "../lib/china-index.mjs";
import recent from "../data/international-admissions.json";
import {internationalAdmissionState} from "../lib/international-admissions.mjs";
const catalogs={
 ca:{name:"Canada",source:"https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/prepare/designated-learning-institutions-list.html",scope:"98 IRCC Designated Learning Institution IDs with the graduate-program flag, covering 156 listed locations. This is an international graduate DLI subset, not all Canadian universities or a program-level offers list."},
 nl:{name:"Netherlands",source:"https://duo.nl/open_onderwijsdata/hoger-onderwijs/adressen/hogescholen-en-universiteiten.jsp",scope:"54 institutions in the official DUO address snapshot: 18 research universities and 36 universities of applied sciences. These are registered main addresses, not all satellite campuses."},
 au:{name:"Australia",source:"https://www.studyaustralia.gov.au/en/plan-your-studies/list-of-australian-universities",scope:"42 universities and 145 Australian campus/locality entries from the Australian government’s Study Australia roster. Overseas campuses are excluded."},
 nz:{name:"New Zealand",source:"https://www.universitiesnz.ac.nz/universities",scope:"All eight universities in the Universities New Zealand roster, with main locations. Branch campuses are not exhaustive."},
} as const;
type Key=keyof typeof catalogs;

export default function InternationalDirectory(){
 const [key,K]=useState<Key>("ca"),[rows,R]=useState<string[][]>([]),[err,E]=useState(false),[region,G]=useState(""),[city,C]=useState(""),[query,Q]=useState(""),[only,O]=useState(false),[degree,D]=useState(""),[page,P]=useState(0),[now,T]=useState(Date.now);
 useEffect(()=>{const a=new AbortController();R([]);E(false);fetch(`/${key}-universities.csv`,{signal:a.signal}).then(r=>{if(!r.ok)throw Error();return r.text()}).then(t=>{const x=csvRows(t);if(x.shift()?.[0]?.replace(/^\uFEFF/,"")!=="institution_id")throw Error();R(x.filter(r=>r.length===7&&r[0]&&r[1]))}).catch(()=>{if(!a.signal.aborted)E(true)});return()=>a.abort()},[key]);
 useEffect(()=>{const x=setInterval(()=>T(Date.now()),30000);return()=>clearInterval(x)},[]);
 const state=(x:typeof recent[number])=>internationalAdmissionState(x,now);
 const forSchool=(id:string)=>recent.filter(p=>p.key===key&&p.id===id&&(!degree||p.degree.includes(degree)));
 const hasOpen=(id:string)=>forSchool(id).some(x=>["Open","Rolling"].includes(state(x)));
 const regions=[...new Set(rows.map(r=>r[2]))].sort(),cities=[...new Set(rows.filter(r=>!region||r[2]===region).map(r=>r[3]))].sort();
 const visible=rows.filter(([id,name,r,c,campus,type])=>(!region||r===region)&&(!city||c===city)&&(!only||hasOpen(id))&&(!degree||forSchool(id).length)&&[id,name,r,c,campus,type].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
 const meta=catalogs[key],limit=40;
 return <section aria-label="International university directory"><h1>International institution indexes</h1><p className="intro">{meta.scope}</p><p><a download href={`/${key}-universities.csv`}>Download {meta.name} CSV</a> · <a href={meta.source}>Official source</a></p><p>Admission is program-specific. Institutions stay listed even when graduate-level admission has not been verified. Selecting a degree lists only reviewed records, not all institutions that offer that degree.</p>
 <div className="filters"><label>Country<select value={key} onChange={e=>{K(e.target.value as Key);G("");C("");Q("");P(0);D("");O(false)}}>{Object.entries(catalogs).map(([k,v])=><option key={k} value={k}>{v.name}</option>)}</select></label><label>State / province / region<select value={region} onChange={e=>{G(e.target.value);C("");P(0)}}><option value="">All regions</option>{regions.map(x=><option key={x}>{x}</option>)}</select></label><label>City / locality<select value={city} onChange={e=>{C(e.target.value);P(0)}}><option value="">All cities</option>{cities.map(x=><option key={x}>{x}</option>)}</select></label><label>Find an institution or campus<input type="search" value={query} onChange={e=>{Q(e.target.value);P(0)}}/></label><label>Reviewed degree<select value={degree} onChange={e=>{D(e.target.value);P(0)}}><option value="">All reviewed degrees</option><option>Master’s</option><option>PhD</option></select></label></div>
 <div className="tools"><label><input type="checkbox" checked={only} onChange={e=>{O(e.target.checked);P(0)}}/> Verified open graduate admissions only</label></div>
 {err?<p role="alert">Could not load the directory. Try the CSV.</p>:!rows.length?<p role="status">Loading directory…</p>:<><p role="status">{new Set(visible.map(r=>r[0])).size} institution IDs · {visible.length} locations match</p><div className="university-list">{visible.slice(page*limit,(page+1)*limit).map(([id,name,r,c,campus,type,site])=><details key={[id,r,c,campus].join("|")}><summary><strong>{name}</strong> · {c}, {r} · {hasOpen(id)?"Verified open listing":"No verified open listing"}</summary><p>{type}{campus?" · "+campus:""} · {id}{/^https?:\/\//.test(site)&&<> · <a href={site}>Institution website</a></>}</p>{forSchool(id).map(x=><p key={x.source}><a href={x.source}>{x.title}</a> · {x.degree} · {state(x)} · {x.date}. {x.funding}</p>)}</details>)}</div>{visible.length>limit&&<div className="tools"><button disabled={!page} onClick={()=>P(page-1)}>Previous</button><span>Page {page+1} of {Math.ceil(visible.length/limit)}</span><button disabled={(page+1)*limit>=visible.length} onClick={()=>P(page+1)}>Next</button></div>}</>}
 </section>
}
