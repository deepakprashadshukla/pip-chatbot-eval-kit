#!/usr/bin/env node
import fs from "node:fs";
import {runTool,validateCorpus} from "./evalkit.mjs";
const d=JSON.parse(fs.readFileSync(new URL("./data/corpus.json",import.meta.url),"utf8"));
try{const [name,arg]=process.argv.slice(2);if(!name||name==="--help"){console.log('Usage: node cli.mjs validate | list_businesses | list_cases \'{"business":"retail","limit":5}\' | get_case \'{"id":"catering-01"}\' | estimate_monthly_cost \'{"base_cents":2000,"usage_units":1400,"included_units":1000,"pack_units":500,"pack_cents":1000}\'');}else{const v=name==="validate"?validateCorpus(d):runTool(d,name,arg?JSON.parse(arg):{});console.log(JSON.stringify(v,null,2));}}catch(e){console.error(e.message);process.exitCode=1;}
