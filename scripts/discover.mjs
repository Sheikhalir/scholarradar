import fs from "node:fs/promises";
import {createHash} from "node:crypto";
import {sources,socialURL,awards,links,dedupe,timelineSignals} from "../lib/discovery.mjs";
const args=process.argv.slice(2);
function option(flag){const ix=args.indexOf(flag);return ix===-1?null:args[ix+1]}
async function readBounded(url){
  const r=await fetch(url,{redirect:"error",signal:AbortSignal.timeout(12000),headers:{Accept:"application/json,text/html;q=0.9","User-Agent":"ScholarRadar-Discovery/1.0"}});
  if(!r.ok)throw Error("HTTP "+r.status);
  const reader=r.body.getReader(), chunks=[];
  let total=0;
  for(;;){
    const {done,value}=await reader.read();
    if(done)break;
    total+=value.length;
    if(total>1500000){await reader.cancel();throw Error("Response exceeds 1.5 MB")}
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}
const only=option("--source");
if(only&&!sources.some(s=>s.id===only))throw Error("Unknown source");
const rows=[], checks=[];
for (const source of sources.filter(s=>!only||only===s.id)){
  try{
    const raw=await readBounded(source.url);
    const found=source.type==="awards"?awards(JSON.parse(raw)):source.type==="timeline"?timelineSignals(raw,source):links(raw,source);
    rows.push(...found);
    checks.push({source:source.id,url:source.url,status:"ok",count:found.length,contentSHA256:createHash("sha256").update(raw).digest("hex")});
  } catch(error){checks.push({source:source.id,url:source.url,status:"unavailable",message:error.message})}
}
if(option("--social")){
  const urls=JSON.parse(await fs.readFile(option("--social"),"utf8"));
  if(!Array.isArray(urls)||urls.length>250)throw Error("Social input must be an array of up to 250 public post URLs");
  for(const raw of urls){
    const lead=socialURL(raw);
    if(lead)rows.push({...lead,verifiedOpening:false,note:"Manually verify with the original lab or university. This workflow does not fetch social posts."});
  }
}
const report={checkedAt:new Date().toISOString(),publication:"Review only. Nothing is written to the live catalog.",checks,candidates:dedupe(rows)};
const out=option("--out");
if(out)await fs.writeFile(out,JSON.stringify(report,null,2)+"\n");else console.log(JSON.stringify(report,null,2));
console.error(checks.map(r=>r.source+": "+r.status+(r.count===undefined?"":` (${r.count})`)).join(", "));
if(!checks.some(r=>r.status==="ok"))process.exitCode=1;
