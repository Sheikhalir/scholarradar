import {applicationStatus} from './browse.mjs';
const norm=x=>String(x||'').toLowerCase().normalize('NFKC').trim();
const support={'Full doctoral funding':25,'Funded PhD opening':25,'Minimum funding package':23,'Competitive TA/RA':17,'Competitive assistantships':17,'Competitive scholarship':15,'Competitive graduate support':15,'Research stipend':14,'Partial tuition':9,'Partial merit scholarship':9};
export function rankProfile(records,p,now=Date.now()){
 return records.filter(r=>r.section==='Graduate Funding'&&r.category===p.degree&&(!p.destination||r.country===p.destination)).map(r=>{
  const status=applicationStatus(r,now), reasons=[];
  let check=false;
  const inField=r.disciplines?.includes(p.discipline);
  const subject=norm(p.subject), matchesSubject=subject&&[r.title,...(r.programs||[])].some(x=>norm(x).includes(subject));
  if(p.discipline&&!inField&&!matchesSubject)return null;
  if(subject&&!matchesSubject&&!inField)return null;
  const gates=r.eligibility||{};
  if(gates.citizenships&&p.citizenship&&!gates.citizenships.some(x=>norm(x)===norm(p.citizenship)))reasons.push('Citizenship not in the published eligible list');
  if(gates.minimumGpa4&&p.gpa!==''&&p.gpa!=null&&Number(p.gpa)<gates.minimumGpa4)reasons.push('Reported GPA is below the published 4.0-scale minimum; verify equivalency');
  if(gates.priorDegree==='Master’s'&&p.prior==='Bachelor’s')reasons.push('The published requirements ask for a master’s degree');
  if(gates.eligibleLeadCitizenship&&norm(p.citizenship)===norm(gates.eligibleLeadCitizenship))reasons.push('Your citizenship is listed; other conditions still apply');
  const blocked=reasons.some(x=>!x.startsWith('Your citizenship'));
  const validGpa=p.gpa!==''&&p.gpa!=null&&Number.isFinite(Number(p.gpa));
  if(gates.standardGpa4&&validGpa&&Number(p.gpa)<gates.standardGpa4){
   check=true;
   reasons.push(gates.gpaException==='documented-range'&&Number(p.gpa)>=gates.reviewFloor
    ?'Published exception band: document relevant preparation or experience before applying.'
    :gates.gpaException==='documented-range'
    ?'Below the published exception band; only lengthy relevant experience may support review. Confirm before paying.'
    :'Below the usual '+gates.standardGpa4.toFixed(2)+'/4.0; confirm the older-degree and CS work exception before paying.');
  }
  if((gates.standardGpa4||gates.minimumGpa4)&&!validGpa){check=true;reasons.push('A GPA threshold is published; enter a comparable 4.0-scale GPA or check degree equivalency.');}
  if(gates.bachelorAlternatives&&p.prior!=='Master’s'&&p.prior!=='PhD'){
   check=true;reasons.push('Confirm research eligibility before applying: a CS master’s, or a bachelor’s with the lab’s university-ranking or publication condition.');
  }
  const eligibility=blocked?'Published condition not met':check?'Confirm eligibility first':'Other requirements still need checking';
  const fundingTiming=r.firstTermFunding||'First-term funding not verified.';
  const time=status==='Open'?20:status==='Upcoming'?12:0;
  const fund=support[r.funding]??4;
  const score=15+(inField?20:0)+(matchesSubject?20:0)+fund+time;
  const tier=blocked||status==='Closed'?3:check?4:status==='Open'?0:status==='Upcoming'?1:2;
  const subjectFit=subject?(matchesSubject?'Matches stated subject':inField?'Related discipline':'No direct subject match'):(inField?'Matches stated discipline':'No subject preference entered');
  return {r,status,score,tier,reasons,eligibility,fundingTiming,subjectFit,matchesSubject:!!matchesSubject,fitField:!!inField};
 }).filter(Boolean).sort((a,b)=>({3:4,4:3}[a.tier]??a.tier)-({3:4,4:3}[b.tier]??b.tier)||b.score-a.score||(a.r.closingDate||'9999').localeCompare(b.r.closingDate||'9999')||a.r.title.localeCompare(b.r.title));
}
