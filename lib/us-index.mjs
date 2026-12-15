import {applicationStatus} from "./browse.mjs";
export function parseInstitutionCSV(csv){
  const rows=[];let row=[],value="",quoted=false;
  for(let i=0;i<csv.length;i++){
    const ch=csv[i];
    if(ch==='"'){
      if(quoted&&csv[i+1]==='"'){value+='"';i++}
      else quoted=!quoted;
    } else if(ch===","&&!quoted){row.push(value);value=""}
    else if(ch==="\n"&&!quoted){row.push(value.replace(/\r$/,""));rows.push(row);row=[];value=""}
    else value+=ch;
  }
  if(row.length||value)rows.push([...row,value.replace(/\r$/,"")]);
  const header=rows.shift();
  if(header?.[0]?.replace(/^\uFEFF/,"")!=="unitid")throw Error("Unexpected directory format");
  return rows.filter(r=>r.length===8&&/^\d+$/.test(r[0])).map(([id,name,city,code,state,control,award,site])=>({id,name,city,code,state,control,award,site:site.startsWith("https://")?site:""}));
}
export function openPrograms(records,now=Date.now()){
  const index=new Map();
  for(const r of records){
    // An advertised lab position or a funding route alone is not graduate admission.
    if(!r.unitid||!r.admissionVerified||!["Open","Rolling"].includes(applicationStatus(r,now)))continue;
    index.set(r.unitid,[...(index.get(r.unitid)||[]),r]);
  }
  return index;
}
