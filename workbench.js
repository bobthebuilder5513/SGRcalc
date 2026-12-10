/* Universal deterministic calculation contract and dimensional quantity engine. */
(function(root){
'use strict';
const U=function(){return root.MCUnits};
function finite(v,label){if(typeof v!=='number'||!Number.isFinite(v))throw new Error((label||'Value')+' must be a finite number');return v}
function execute(module,values){
 if(!module||typeof module.run!=='function')throw new Error('Unknown calculation module');
 const inputs={};
 for(const field of module.in||[]){
  const value=values[field.k];
  if(value==null){if(!field.o&&field.d==null&&!field.opts)throw new Error('Missing input: '+field.l);inputs[field.k]=value;continue}
  if(field.opts){inputs[field.k]=value;continue}
  finite(value,field.l);
  const info=field.u&&U()&&U().unitInfo(field.u);
  if(field.u&&info&&!Number.isFinite(value*info.scale+info.offset))throw new Error('Invalid dimensional input: '+field.l);
  inputs[field.k]=value;
 }
 const result=module.run(inputs);
 if(!result||!Array.isArray(result.out)||!result.out.length)throw new Error(module.name+' returned no outputs');
 const out=result.out.map(function(item,index){
  if(!Array.isArray(item)||item.length<3)throw new Error('Invalid output contract at '+module.name+' output '+(index+1));
  const label=item[0],value=item[1],unit=item[2],precision=item[3];finite(value,module.name+' / '+label);
  return [String(label),value,String(unit==null?'':unit),precision];
 });
 return {out:out,steps:Array.isArray(result.steps)?result.steps.map(String):[],meta:{
  id:module.id,name:module.name,category:module.cat,formula:module.f,
  assumptions:(module.as||[]).slice(),reference:module.reference||'General engineering relation; reference validation pending.',
  inputUnits:Object.fromEntries((module.in||[]).filter(function(x){return x.u}).map(function(x){return [x.k,x.u]})),
  outputCount:out.length,engineVersion:'1.0.0',timestamp:new Date().toISOString()
 }};
}
function raw(value,dim){return Object.freeze({value:finite(value),dim:dim.slice(),unit:null,base:value,scale:1,offset:0})}
function Q(value,unit){const info=U()&&U().unitInfo(unit);if(!info)throw new Error('Unsupported dimensional unit: '+unit);return Object.freeze({value:finite(value),dim:info.dim,unit:unit,base:value*info.scale+info.offset,scale:info.scale,offset:info.offset})}
function same(a,b){return a.dim.length===b.dim.length&&a.dim.every(function(v,i){return v===b.dim[i]})}
function add(a,b){if(!same(a,b))throw new Error('Cannot add quantities with different dimensions');return raw(a.base+b.base,a.dim)}
function sub(a,b){if(!same(a,b))throw new Error('Cannot subtract quantities with different dimensions');return raw(a.base-b.base,a.dim)}
function mul(a,b){return raw(a.base*b.base,a.dim.map(function(v,i){return v+b.dim[i]}))}
function div(a,b){if(b.base===0)throw new Error('Division by zero');return raw(a.base/b.base,a.dim.map(function(v,i){return v-b.dim[i]}))}
function pow(a,b){if(b.dim.some(function(x){return x!==0}))throw new Error('Exponent must be dimensionless');if(a.base<0&&!Number.isInteger(b.base))throw new Error('Fractional power of a negative quantity');return raw(Math.pow(a.base,b.base),a.dim.map(function(x){return x*b.base}))}
function sqrt(a){if(a.dim.some(function(x){return x%2!==0}))throw new Error('Square root requires even dimension exponents');if(a.base<0)throw new Error('Square root of a negative quantity');return raw(Math.sqrt(a.base),a.dim.map(function(x){return x/2}))}
function evaluate(expression,variables){
 const src=String(expression).replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/π/g,'pi'),re=/\s*(?:(\d*\.?\d+(?:e[+-]?\d+)?)|([A-Za-z_]\w*)|([-+*/^(),]))/iy,t=[];let p=0;
 while(p<src.length){re.lastIndex=p;const m=re.exec(src);if(!m)throw new Error('Invalid formula character at '+p);t.push(m[1]||m[2]||m[3]);p=re.lastIndex}
 let i=0;variables=variables||{};
 const ex=function(){let v=tm();while(t[i]==='+'||t[i]==='-'){const o=t[i++],b=tm();v=o==='+'?add(v,b):sub(v,b)}return v};
 const tm=function(){let v=un();while(t[i]==='*'||t[i]==='/'){const o=t[i++],b=un();v=o==='*'?mul(v,b):div(v,b)}return v};
 const un=function(){if(t[i]==='-'){i++;const a=un();return raw(-a.base,a.dim)}if(t[i]==='+'){i++;return un()}return pw()};
 const pw=function(){let a=atom();if(t[i]==='^'){i++;a=pow(a,un())}return a};
 const atom=function(){const k=t[i++];if(k===undefined)throw new Error('Incomplete formula');if(k==='('){const v=ex();if(t[i++]!==')')throw new Error('Missing closing parenthesis');return v}
  if(/^\d/.test(k))return raw(Number(k),[0,0,0,0,0]);
  const name=k.toLowerCase(),v=variables[k]===undefined?variables[name]:variables[k];
  if(v&&typeof v==='object'&&Array.isArray(v.dim))return v;if(v!=null)return raw(Number(v),[0,0,0,0,0]);
  if(name==='pi')return raw(Math.PI,[0,0,0,0,0]);if(name==='e')return raw(Math.E,[0,0,0,0,0]);
  if(['sqrt','abs','sin','cos','tan','ln','log','exp'].indexOf(name)>=0&&t[i]==='('){i++;const a=ex();if(t[i++]!==')')throw new Error('Missing closing parenthesis');if(name==='sqrt')return sqrt(a);if(a.dim.some(function(x){return x!==0}))throw new Error(name+' requires a dimensionless argument');const f={abs:Math.abs,sin:Math.sin,cos:Math.cos,tan:Math.tan,ln:Math.log,log:Math.log10,exp:Math.exp};return raw(f[name](a.base),[0,0,0,0,0])}
  throw new Error('Unknown variable: '+k)};
 const result=ex();if(i<t.length)throw new Error('Unexpected token '+t[i]);if(!Number.isFinite(result.base))throw new Error('Formula result is not finite');return result;
}
root.MCWorkbench={version:'1.0.0',execute:execute,Q:Q,quantity:Q,add:add,subtract:sub,multiply:mul,divide:div,power:pow,sqrt:sqrt,evaluate:evaluate,unitInfo:function(u){return U()&&U().unitInfo(u)},convert:function(v,a,b){return U().convert(v,a,b)}};
if(typeof module!=='undefined'&&module.exports)module.exports=root.MCWorkbench;
})(typeof globalThis!=='undefined'?globalThis:this);
