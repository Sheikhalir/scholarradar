import {departments,parseFaculty} from "../../../lib/faculty-sources.mjs";
import snapshots from "../../../data/faculty-snapshot.json";
export const dynamic="force-dynamic";
const max=700000;
export async function GET(req:Request){
 const id=new URL(req.url).searchParams.get("department");
 const d=departments.find(x=>x.id===id);
 if(!d)return Response.json({error:"Unknown reviewed department"},{status:404});
 try{
  const limit=AbortSignal.timeout(8000);
  const upstream=await fetch(d.source,{redirect:"error",signal:limit,headers:{accept:"text/html"}});
  if(!upstream.ok||!upstream.headers.get("content-type")?.includes("text/html")||!upstream.body||Number(upstream.headers.get("content-length")||0)>max)throw Error();
  const reader=upstream.body.getReader(),decoder=new TextDecoder();let bytes=0,html="";
  while(true){
   const {done,value}=await reader.read();if(done)break;
   bytes+=value.byteLength;if(bytes>max){await reader.cancel();throw Error()}
   html+=decoder.decode(value,{stream:true});
  }
  html+=decoder.decode();
  const people=parseFaculty(d,html);
  if(!people.length)throw Error();
  return Response.json({source:d.source,people,mode:"live"},{headers:{"Cache-Control":"public, max-age=1800"}});
 }catch{const saved=snapshots[d.id as keyof typeof snapshots];
 if(saved?.people.length)return Response.json({source:d.source,...saved,mode:"snapshot"},{headers:{"Cache-Control":"public, max-age=300"}});
 return Response.json({source:d.source,error:"The official directory could not be read right now."},{status:502,headers:{"Cache-Control":"no-store"}})}
}
