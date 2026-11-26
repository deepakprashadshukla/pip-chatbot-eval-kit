import fs from "node:fs";
const data=JSON.parse(fs.readFileSync(new URL("../data/corpus.json",import.meta.url),"utf8"));
fs.writeFileSync(new URL("../corpus.mjs",import.meta.url),"export default "+JSON.stringify(data)+";\n");
