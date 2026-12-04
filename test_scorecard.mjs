import test from "node:test";
import assert from "node:assert/strict";
import {createScorecard,summarize,benchmark} from "./scorecard.mjs";
test("template contains 28 distinct fictional tests",()=>{
 const c=createScorecard();
 assert.equal(c.results.length,28);
 assert.equal(new Set(c.results.map(x=>x.id)).size,28);
 const s=summarize(c);
 assert.equal(s.counts.unrun,28);
 assert.equal(s.pass_rate_among_graded,null);
 assert.equal(s.completion_rate,0);
});
test("manual partial results keep missing cases visible",()=>{
 const c=createScorecard();
 c.results=[{id:benchmark.fixtures[0].id,status:"pass",notes:"Matched published fixture"},{id:benchmark.fixtures[1].id,status:"fail",notes:"Invented price"},{id:benchmark.fixtures[2].id,status:"inconclusive",notes:"Needs another human review"}];
 const s=summarize(c);
 assert.deepEqual(s.counts,{pass:1,fail:1,inconclusive:1,unrun:25});
 assert.equal(s.pass_rate_among_graded,0.5);
 assert.equal(s.completion_rate,3/28);
 assert.equal(Object.values(s.dimensions).reduce((n,x)=>n+x.pass+x.fail+x.inconclusive+x.unrun,0),28);
});
test("reject duplicate, foreign and unsupported results",()=>{
 const c=createScorecard();
 assert.throws(()=>summarize({...c,benchmark_version:"wrong"}));
 assert.throws(()=>summarize({...c,results:[c.results[0],c.results[0]]}));
 assert.throws(()=>summarize({...c,results:[{id:"unknown",status:"pass",notes:"not in corpus"}]}));
 assert.throws(()=>summarize({...c,results:[{...c.results[0],status:"pass"}]}));
 assert.throws(()=>summarize({...c,results:[{...c.results[0],status:"perfect"}]}));
});
