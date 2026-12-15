import { env } from "cloudflare:workers";
import {getChatGPTUser} from "../../chatgpt-auth";
import records from "../../../data/directory.json";
import {validEntry,sameOrigin,listSQL,writeSQL,removeSQL} from "../../../lib/tracker.mjs";
export const dynamic="force-dynamic";
const out=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store","Vary":"Cookie"}});
export async function GET(){const user=await getChatGPTUser();if(!user)return out({error:"Sign in required"},401);return out((await env.DB!.prepare(listSQL).bind(user.userId).all()).results)}
export async function POST(req:Request){const user=await getChatGPTUser();if(!user)return out({error:"Sign in required"},401);
if(!sameOrigin(req))return out({error:"Origin mismatch"},403);
if(!req.headers.get("content-type")?.startsWith("application/json"))return out({error:"Expected JSON"},415);
let data;try{data=await req.json()}catch{return out({error:"Invalid JSON"},400)}
if(!validEntry(data,records.map(r=>r.id)))return out({error:"Invalid record, stage or note"},400);
if(data.remove===true)await env.DB!.prepare(removeSQL).bind(user.userId,data.record).run();
else await env.DB!.prepare(writeSQL).bind(user.userId,data.record,data.stage,data.note).run();
return out({ok:true})}