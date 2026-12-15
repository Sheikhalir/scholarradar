import test from "node:test";
import assert from "node:assert/strict";
import {awards,links,socialURL,dedupe,sources} from "../lib/discovery.mjs";
import {matches} from "../lib/browse.mjs";
test("NSF rows are grant leads, never student openings",()=>{
 const rows=awards({response:{award:[{id:"1234567",title:"Fellowship",awardeeName:"University"}]}});
 assert.equal(rows[0].verifiedOpening,false);assert.equal(rows[0].sourceType,"Grant lead");assert.throws(()=>awards({response:{}}));
});
test("official indexes stay on the same HTTPS origin and deduplicate",()=>{
 const s=sources[1], p='/scholarships-bourses/opportunity.aspx';
 const rows=links(`<a href="${p}">New scholarship</a><a href="${p}#again">New scholarship</a><a href="//evil.example/scholarships-bourses/fake">Research grant</a>`,s);
 assert.equal(rows.length,1);assert.equal(rows[0].verifiedOpening,false);assert.equal(new URL(rows[0].url).hostname,"www.educanada.ca");
});
test("social intake accepts only actual public-post URL forms and canonicalizes duplicates",()=>{
 const a=socialURL("https://twitter.com/lab/status/123?ref=1"),b=socialURL("https://x.com/lab/status/123");
 assert.equal(dedupe([a,b]).length,1);assert.equal(socialURL("https://x.com/lab"),null);
 assert.equal(socialURL("https://x.com@evil.test/lab/status/123"),null);
 assert.equal(socialURL("https://www.linkedin.com/posts/lab_position").sourceType,"LinkedIn lead");
});
test("a country filter works without typing keywords",()=>{
 const filter={discipline:"All",country:"Canada",category:"All",fund:"All",status:"All",search:""};
 const row={title:"Opportunity",country:"Canada",disciplines:["Engineering"]};
 assert.equal(matches(row,filter),true);assert.equal(matches({...row,country:"China"},filter),false);
});
test("timeline dates are review hints, not verified openings",async()=>{
 const {timelineSignals}=await import("../lib/discovery.mjs");const r=timelineSignals('<script>May 3</script>Applications close February 27, 2027.',sources[3])[0];
 assert.deepEqual(r.dateSignals,["February 27, 2027"]);
 assert.equal(r.verifiedOpening,false);
});
test("specific subject, region and decision filters compose independently of keyword",()=>{
 const filters={discipline:"All",country:"Canada",category:"All",fund:"All",status:"All",search:"",program:"Machine Learning",region:"Manitoba",decisionOnly:false};
 const r={country:"Canada",region:"Manitoba",programs:["Machine Learning","Climate Science"],disciplines:["Science"],title:"Climate Lab"};
 assert.equal(matches(r,filters),true);assert.equal(matches(r,{...filters,decisionOnly:true}),false);assert.equal(matches(r,{...filters,region:"Ontario"}),false);assert.equal(matches(r,{...filters,program:"Deep Learning"}),false);
});
