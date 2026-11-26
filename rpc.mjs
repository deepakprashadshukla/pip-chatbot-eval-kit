import {tools,runTool,validateCorpus} from "./evalkit.mjs";
const protocols=["2025-11-25","2025-06-18","2025-03-26"];
const HEADERS={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'; base-uri 'none'"};
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{...HEADERS,"Content-Type":"application/json; charset=utf-8"}});
const text=(body,status=200,extra={})=>new Response(body,{status,headers:{...HEADERS,"Content-Type":"text/plain; charset=utf-8",...extra}});
const err=(id,code,message,status=200)=>json({jsonrpc:"2.0",id:id??null,error:{code,message}},status);
const ok=(id,result)=>json({jsonrpc:"2.0",id,result});
async function readBounded(request){const len=request.headers.get("content-length");if(len&&(!/^\d+$/.test(len)||Number(len)>16384))throw Error("Request too large");if(!request.body)throw Error("Missing body");const reader=request.body.getReader();let size=0,decoder=new TextDecoder("utf-8",{fatal:true}),out="";try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>16384){await reader.cancel();throw Error("Request too large");}out+=decoder.decode(value,{stream:true});}return JSON.parse(out+decoder.decode());}finally{reader.releaseLock();}}
export function makeHandler(corpus,{host="mcp.chatbotpricing.com"}={}){const inventory=validateCorpus(corpus);
return async request=>{
 const url=new URL(request.url);
 if(url.hostname!==host)return text("Not found",404);
 const origin=request.headers.get("Origin");if(origin&&origin!=="https://"+host)return text("Origin not allowed",403);
 if(url.pathname==="/"&&["GET","HEAD"].includes(request.method)){
 const doc='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PIP Chatbot Evaluation MCP</title><main><h1>PIP Chatbot Evaluation MCP</h1><p>A free, read-only research server for the synthetic chatbot evaluation pack and a cost scenario calculator. No chatbot execution, live vendor prices, tenant data or paid model calls.</p><p>Streamable HTTP endpoint: <code>https://'+host+'/mcp</code>. Supports MCP 2025-11-25 and older listed protocol revisions. No authentication or session required.</p><ul><li><a href="https://chatbotpricing.com/lab/chatbot-test-pack/">Browse the original evaluation pack</a></li><li><a href="https://github.com/deepakprashadshukla/pip-chatbot-eval-kit">Source, usage and reproducible tests</a></li><li><a href="https://chatbotpricing.com/tools/cost-calculator/">Interactive cost calculator</a></li></ul><p>'+inventory.cases+' fictional cases. Attribution required; no real customer information.</p></main></html>';
 return new Response(request.method==="HEAD"?null:doc,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-cache","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'; base-uri 'none'"}});
 }
 if(url.pathname==="/healthz"&&request.method==="GET")return json({status:"ok",...inventory,tools:tools.length,readOnly:true});
 if(url.pathname!=="/mcp"||url.search)return text("Not found",404);
 if(request.method!=="POST")return text("POST only",405,{Allow:"POST"});
 if(!/^application\/json(?:;|$)/i.test(request.headers.get("Content-Type")||""))return err(null,-32600,"Use application/json",415);
 const accept=request.headers.get("Accept")||"";if(accept&&!accept.includes("application/json")&&!accept.includes("*/*"))return err(null,-32600,"Client must accept application/json",406);
 const version=request.headers.get("MCP-Protocol-Version");if(version&&!protocols.includes(version))return err(null,-32600,"Unsupported protocol version",400);
 if(request.headers.get("MCP-Session-Id"))return err(null,-32600,"Stateless server does not issue sessions",400);
 let r;try{r=await readBounded(request);}catch{return err(null,-32700,"Invalid or oversized JSON",400);}
 if(!r||Array.isArray(r)||r.jsonrpc!=="2.0"||typeof r.method!=="string"||(Object.hasOwn(r,"id")&&!(typeof r.id==="string"||Number.isSafeInteger(r.id))))return err(null,-32600,"Invalid Request",400);
 const id=r.id;if(id===undefined){if(r.method.startsWith("notifications/"))return new Response(null,{status:202,headers:HEADERS});return err(null,-32600,"Request ID required",400);}
 if(r.method==="initialize"){const v=r.params?.protocolVersion;if(typeof v!=="string")return err(id,-32602,"Missing protocolVersion");return ok(id,{protocolVersion:protocols.includes(v)?v:protocols[0],capabilities:{tools:{listChanged:false}},serverInfo:{name:"pip-chatbot-eval-kit",version:"1.0.0"},instructions:"Read-only synthetic evaluation and generic cost estimates. No user data or live vendor results."});}
 if(r.method==="ping")return ok(id,{});
 if(r.method==="tools/list")return ok(id,{tools});
 if(r.method==="tools/call"){if(!r.params||typeof r.params.name!=="string")return err(id,-32602,"Missing tool name");if(!tools.some(t=>t.name===r.params.name))return err(id,-32602,"Unknown tool");try{const result=runTool(corpus,r.params.name,r.params.arguments??{});return ok(id,{content:[{type:"text",text:JSON.stringify(result)}],structuredContent:result,isError:false});}catch(e){return ok(id,{content:[{type:"text",text:String(e.message).slice(0,180)}],isError:true});}}
 return err(id,-32601,"Method not found");
};}
