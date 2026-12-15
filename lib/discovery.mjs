export const sources = [
  {id:"nsf",country:"United States",type:"awards",url:"https://api.nsf.gov/services/v1/awards.json?keyword=graduate%20research%20assistant&printFields=id,title,awardeeName,startDate,expDate"},
  {id:"educanada",country:"Canada",type:"links",url:"https://www.educanada.ca/scholarships-bourses/index.aspx?lang=eng"},
  {id:"ucas",country:"China",type:"links",url:"https://english.ucas.edu.cn/index.php/admission/international-students/financial-aid"},
  {id:"princeton-deadlines",country:"United States",type:"timeline",url:"https://gradschool.princeton.edu/admission-onboarding/prepare/application-deadlines"},
  {id:"ubc-civil",country:"Canada",type:"timeline",url:"https://www.grad.ubc.ca/prospective-students/graduate-degree-programs/phd-civil-engineering"},
  {id:"csu-graduate",country:"China",type:"timeline",url:"https://intl.csu.edu.cn/info/1140/4042.htm"},
  {id:"tsinghua-advanced",country:"China",type:"timeline",url:"https://ac.cs.tsinghua.edu.cn/application.html"}
];
export function socialURL(raw){
  try{
    const u=new URL(raw);
    if(u.protocol!=="https:"||u.port||u.username||u.password)return null;
    const linkedin=["linkedin.com","www.linkedin.com"].includes(u.hostname)&&/^\/(?:posts|feed\/update)\/[^/]+\/?$/.test(u.pathname);
    const x=["x.com","www.x.com","twitter.com","www.twitter.com"].includes(u.hostname)&&/^\/\w+\/status\/\d+\/?$/.test(u.pathname);
    if(!linkedin&&!x)return null;
    return {url:`https://${linkedin?"www.linkedin.com":"x.com"}${u.pathname.replace(/\/$/,"")}`,sourceType:linkedin?"LinkedIn lead":"X lead"};
  }catch{return null}
}
export function awards(data){
  if(!Array.isArray(data?.response?.award))throw Error("Unexpected NSF response");
  return data.response.award.filter(r=>/^\d{6,12}$/.test(r.id)&&r.title).slice(0,30).map(r=>({
    url:"https://www.nsf.gov/awardsearch/showAward?AWD_ID="+r.id,
    title:r.title, institution:r.awardeeName, grantStarts:r.startDate, grantEnds:r.expDate,
    country:"United States",sourceType:"Grant lead",verifiedOpening:false,
    note:"An award is not a student opening. Check the lab for a current recruitment announcement."
  }));
}
export function links(html,source){
  const base=new URL(source.url);
  const rows=[];
  for(const match of html.matchAll(/<a\b[^>]*\bhref\s*=\s*(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a>/gi)){
    try{
      const u=new URL(match[2].replaceAll("&amp;","&"),base);
      if(u.origin!==base.origin||u.username||u.password||u.pathname===base.pathname)continue;
      if(source.id==="educanada"&&!u.pathname.includes("/scholarships-bourses/"))continue;
      if(source.id==="ucas"&&!u.pathname.includes("/international-students/financial-aid/"))continue;
      const title=match[3].replace(/<[^>]*>/g," ").replaceAll("&amp;","&").replace(/\s+/g," ").trim();
      if(!/scholarship|fellowship|award|stipend|funding|grant/i.test(title))continue;
      u.hash="";
      rows.push({url:u.href,title:title.slice(0,200),country:source.country,sourceType:"Official directory lead",verifiedOpening:false});
      if(rows.length>=100)break;
    }catch{}
  }
  return dedupe(rows).slice(0,30);
}
export function dedupe(rows){
  return [...new Map(rows.map(r=>[r.url,r])).values()];
}

export function timelineSignals(html,source){
 const plain=html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi," ").replace(/<[^>]*>/g," ").replace(/&(?:nbsp|#160);/gi," ").replace(/\s+/g," ");
 const hits=[...plain.matchAll(/\b(?:(?:19|20)\d{2}-\d{2}-\d{2}|(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+(?:19|20)\d{2})?)\b/gi)].map(x=>x[0]);
 return [{url:source.url,country:source.country,sourceType:"Official university timeline lead",verifiedOpening:false,dateSignals:[...new Set(hits)].slice(0,35),note:"Raw date signals can include other terms or intakes. Confirm the program, cycle, window and time zone before catalog updates."}];
}
