export function internationalAdmissionState(record, now = Date.now()){
 if(record.opens && now < Date.parse(record.opens)) return "Upcoming";
 if(record.end && now >= Date.parse(record.end)) return "Closed";
 return record.end ? "Open" : "Rolling";
}
