export function csvRows(csv){
 const rows=[];let row=[],value="",quoted=false;
 for(let i=0;i<csv.length;i++){const c=csv[i];if(c==='"'){if(quoted&&csv[i+1]==='"'){value+='"';i++}else quoted=!quoted}else if(c===","&&!quoted){row.push(value);value=""}else if(c==="\n"&&!quoted){rows.push([...row,value.replace(/\r$/,"")]);row=[];value=""}else value+=c}
 if(row.length||value)rows.push([...row,value]);
 return rows;
}
export function parseChinaCSV(csv){
 const rows=csvRows(csv);
 if(rows.shift()?.[0]?.replace(/^\uFEFF/,"")!=="institution_id")throw Error("Invalid China roster header");
 return rows.filter(r=>(r.length===7||r.length===13)&&/^\d{10}$/.test(r[0])).map(([id,name,province,city,level,authority,note,nameEn,nameStatus,provinceEn,cityEn,authorityEn,noteEn])=>({id,name,province,city,level,authority,note,nameEn,nameStatus,provinceEn,cityEn,authorityEn,noteEn}));
}
export function chinaWindow(record, now=Date.now()){
 if(record.opensAt&&now<Date.parse(record.opensAt))return "Upcoming";
 const end=Date.parse(record.closesAt??record.closeDate+"T23:59:59+08:00");
 return Number.isFinite(end) ? now>end?"Closed":"Open" : "Not verified";
}
