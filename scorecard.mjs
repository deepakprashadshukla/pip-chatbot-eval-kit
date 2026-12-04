#!/usr/bin/env node
import fs from "node:fs";
import {pathToFileURL} from "node:url";
export const benchmark=JSON.parse(fs.readFileSync(new URL("./data/website-chatbot-benchmark-v1.json",import.meta.url),"utf8"));
const statuses=new Set(["unrun","pass","fail","inconclusive"]);
export function createScorecard(){
 return {benchmark_version:benchmark.version,scope:"Manual evaluation of fictional cases; not a vendor ranking.",system:"",model_version:"",review_date:"",results:benchmark.fixtures.map(f=>({id:f.id,status:"unrun",notes:""}))};
}
export function summarize(card){
 if(!card||card.benchmark_version!==benchmark.version||!Array.isArray(card.results))throw new Error("Scorecard must match the benchmark version and include results");
 const fixtures=new Map(benchmark.fixtures.map(f=>[f.id,f]));
 const rows=new Map();
 for(const r of card.results){
  if(!r||!fixtures.has(r.id)||rows.has(r.id)||!statuses.has(r.status)||typeof r.notes!=="string")throw new Error("Unknown or duplicate case, invalid status or non-text notes");
  if(r.status!=="unrun"&&!r.notes.trim())throw new Error("Record a short evidence-based review note for each evaluated case");
  rows.set(r.id,r.status);
 }
 const blank=()=>({pass:0,fail:0,inconclusive:0,unrun:0});
 const counts=blank(),dimensions=new Map();
 for(const f of benchmark.fixtures){
  if(!dimensions.has(f.dimension))dimensions.set(f.dimension,blank());
  const status=rows.get(f.id)||"unrun";
  counts[status]++;
  dimensions.get(f.dimension)[status]++;
 }
 const graded=counts.pass+counts.fail;
 return {benchmark_version:benchmark.version,total:benchmark.fixtures.length,counts,
  graded,pass_rate_among_graded:graded?counts.pass/graded:null,
  completion_rate:(graded+counts.inconclusive)/benchmark.fixtures.length,
  dimensions:Object.fromEntries(dimensions),
  note:"Manual reviewer decisions only. Incomplete and inconclusive cases are visible. This is not a measured vendor ranking, certification or automated model evaluation."};
}
export function main(){
 const [command,file]=process.argv.slice(2);
 try{
  if(command==="template"&&!file)console.log(JSON.stringify(createScorecard(),null,2));
  else if(command==="summarize"&&file)console.log(JSON.stringify(summarize(JSON.parse(fs.readFileSync(file,"utf8"))),null,2));
  else if(!command||command==="--help")console.log("Usage: node scorecard.mjs template | summarize <local-scorecard.json>");
  else throw new Error("Unknown command. Use --help.");
 }catch(e){console.error(e.message);process.exitCode=1;}
}
if(process.argv[1]&&pathToFileURL(fs.realpathSync(process.argv[1])).href===import.meta.url)main();
