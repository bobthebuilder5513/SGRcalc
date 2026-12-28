// SGRcalc AI backend — Node 20+, no third-party runtime dependencies.
const http = require('node:http');
const { URL } = require('node:url');

const PORT = Number(process.env.PORT || 10000);
const API_KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.OPENAI_MODEL || 'gpt-6.3-astra';
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || 'https://bobthebuilder5513.github.io';

const units = {
  kw:['power',1,'kW'], kilowatt:['power',1,'kW'], kilowatts:['power',1,'kW'],
  hp:['power',0.7456998716,'hp'], horsepower:['power',0.7456998716,'hp'],
  w:['power',0.001,'W'], watt:['power',0.001,'W'], watts:['power',0.001,'W'],
  mw:['power',1000,'MW'],
  mm:['length',0.001,'mm'], cm:['length',0.01,'cm'], m:['length',1,'m'], metre:['length',1,'m'], meter:['length',1,'m'],
  ft:['length',0.3048,'ft'], feet:['length',0.3048,'ft'], inch:['length',0.0254,'in'], inches:['length',0.0254,'in'], in:['length',0.0254,'in'],
  kg:['mass',1,'kg'], g:['mass',0.001,'g'], tonne:['mass',1000,'tonne'], mt:['mass',1000,'MT'], lb:['mass',0.45359237,'lb'],
  bar:['pressure',100000,'bar'], kpa:['pressure',1000,'kPa'], mpa:['pressure',1000000,'MPa'], psi:['pressure',6894.757293,'psi'],
  l:['volume',0.001,'L'], litre:['volume',0.001,'L'], liter:['volume',0.001,'L'], ml:['volume',0.000001,'mL'], m3:['volume',1,'m³'], ft3:['volume',0.0283168466,'ft³'],
  m2:['area',1,'m²'], sqm:['area',1,'m²'], ft2:['area',0.09290304,'ft²'], sqft:['area',0.09290304,'ft²']
};
const aliases = {kilowatt:'kw',kilowatts:'kw',horsepower:'hp',watt:'w',watts:'w',metre:'m',meter:'m',feet:'ft',inch:'in',inches:'in',litre:'l',liter:'l',mt:'tonne',sqm:'m2',sqft:'ft2'};
function convert(value, from, to) {
  const a=units[aliases[from]||from], b=units[aliases[to]||to];
  if(!a||!b||a[0]!==b[0]||!Number.isFinite(value)) return null;
  const result=value*a[1]/b[1];
  return {value,from:a[2],result,to:b[2],formula:`${a[2]} × ${a[1]/b[1]}`};
}
function json(res,status,data,origin) {
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':origin,'Vary':'Origin','Cache-Control':'no-store'});
  res.end(JSON.stringify(data));
}
const schema={type:'object',additionalProperties:false,properties:{
 intent:{type:'string',enum:['unit_conversion','calculator_help','general_question','clarify']},
 reply:{type:'string'},
 value:{type:['number','null']},from_unit:{type:['string','null']},to_unit:{type:['string','null']},
 calculator_query:{type:['string','null']}
},required:['intent','reply','value','from_unit','to_unit','calculator_query']};
const instructions=`You are SGRcalc's natural-language calculation assistant. Understand ordinary informal English, Indian English, typos, shorthand and mixed unit wording. Example: "700 kw motor is howmuch hp", "700 kilowatts in horse power", "what hp for a 700 kW motor" all mean convert 700 kW to hp. Extract a unit conversion when the user supplies a value and asks for an equivalent unit. Do not confuse motor rated electrical/mechanical power conversion with efficiency: kW to mechanical horsepower is a unit conversion only; do not apply motor efficiency unless asked. For conversions return intent unit_conversion and normalized value/from_unit/to_unit. For requests to find a SGRcalc tool, use calculator_help and set calculator_query to a concise search. If essential information is missing, ask one concise question and use clarify. Never invent calculation inputs, formulas, standards, prices or safety-critical design approvals. For general educational questions answer directly in reply. Keep replies clear and concise. The server performs all numerical conversions; do not calculate a conversion yourself.`;
async function handle(req,res) {
 const origin=req.headers.origin||ALLOWED_ORIGIN;
 if(origin!==ALLOWED_ORIGIN && origin!=='https://bobthebuilder5513.github.io') return json(res,403,{error:'Origin not allowed'},ALLOWED_ORIGIN);
 if(req.method==='OPTIONS'){res.writeHead(204,{'Access-Control-Allow-Origin':ALLOWED_ORIGIN,'Access-Control-Allow-Methods':'POST,GET,OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'86400'});return res.end();}
 const url=new URL(req.url,'http://localhost');
 if(req.method==='GET'&&url.pathname==='/health')return json(res,200,{ok:true,service:'sgrcalc-ai',model:MODEL,configured:Boolean(API_KEY)},ALLOWED_ORIGIN);
 if(req.method!=='POST'||url.pathname!=='/api/assistant')return json(res,404,{error:'Not found'},ALLOWED_ORIGIN);
 if(!API_KEY)return json(res,503,{error:'AI backend is not configured. Add OPENAI_API_KEY to the service environment.'},ALLOWED_ORIGIN);
 let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>16000)return json(res,413,{error:'Request too large'},ALLOWED_ORIGIN);}
 let body;try{body=JSON.parse(raw)}catch{return json(res,400,{error:'Invalid JSON'},ALLOWED_ORIGIN);}
 const message=String(body.message||'').trim().slice(0,2000);
 if(!message)return json(res,400,{error:'Message is required'},ALLOWED_ORIGIN);
 const catalog=Array.isArray(body.calculators)?body.calculators.slice(0,500).map(x=>({id:String(x.id||''),name:String(x.name||''),category:String(x.category||'')})):[];
 const input=`User request: ${message}\nAvailable calculator catalogue (select only if relevant): ${JSON.stringify(catalog)}`;
 let upstream;
 try{
  upstream=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{Authorization:'Bearer '+API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:MODEL,instructions,input,text:{format:{type:'json_schema',name:'sgrcalc_intent',strict:true,schema}},max_output_tokens:500,store:false})});
 }catch(e){return json(res,502,{error:'Could not reach the AI service.'},ALLOWED_ORIGIN);}
 const data=await upstream.json().catch(()=>({}));
 if(!upstream.ok)return json(res,502,{error:data.error?.message||'AI provider request failed.'},ALLOWED_ORIGIN);
 const textOut=(data.output||[]).flatMap(x=>x.content||[]).filter(x=>x.type==='output_text').map(x=>x.text).join('');
 let parsed;try{parsed=JSON.parse(textOut)}catch{return json(res,502,{error:'AI returned an unreadable response.'},ALLOWED_ORIGIN);}
 if(parsed.intent==='unit_conversion'){
  const result=convert(Number(parsed.value),String(parsed.from_unit||'').toLowerCase(),String(parsed.to_unit||'').toLowerCase());
  if(!result)return json(res,200,{reply:'I understood that you want a unit conversion, but I could not validate those units as a compatible pair. Please confirm the units.'},ALLOWED_ORIGIN);
  const digits=Math.abs(result.result)>=100?2:Math.abs(result.result)>=1?4:6;
  return json(res,200,{intent:'unit_conversion',reply:`${result.value.toLocaleString('en-IN')} ${result.from} = ${result.result.toLocaleString('en-IN',{maximumFractionDigits:digits})} ${result.to}\n\nThis is a direct unit conversion. For a motor, it does not apply efficiency or power-factor corrections.`,calculation:result},ALLOWED_ORIGIN);
 }
 if(parsed.intent==='calculator_help'&&parsed.calculator_query){
  const q=parsed.calculator_query.toLowerCase();
  const found=catalog.find(x=>(x.name+' '+x.category).toLowerCase().includes(q))||catalog.find(x=>q.split(/\s+/).some(w=>w.length>3&&(x.name+' '+x.category).toLowerCase().includes(w)));
  if(found)return json(res,200,{intent:'calculator_help',reply:parsed.reply,calculator:found},ALLOWED_ORIGIN);
 }
 return json(res,200,{intent:parsed.intent,reply:parsed.reply},ALLOWED_ORIGIN);
}
if (require.main === module) http.createServer((req,res)=>handle(req,res).catch(()=>json(res,500,{error:'Unexpected assistant error.'},ALLOWED_ORIGIN))).listen(PORT,'0.0.0.0',()=>console.log('SGRcalc AI listening on '+PORT));\nmodule.exports = { convert };
