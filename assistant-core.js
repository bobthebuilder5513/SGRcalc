/* SGRcalc local intelligence core: intent parsing + deterministic calculations. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.SGRAssistantCore=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const U={};
function unit(names,dimension,factor,label){for(const n of names)U[n]={dimension,factor,label};}
unit(['kw','kilowatt','kilowatts'],'power',1,'kW');unit(['hp','horsepower','horse power'],'power',0.7456998716,'hp');unit(['w','watt','watts'],'power',.001,'W');unit(['mw','megawatt','megawatts'],'power',1000,'MW');
unit(['mm','millimeter','millimeters','millimetre','millimetres'],'length',.001,'mm');unit(['cm','centimeter','centimeters','centimetre','centimetres'],'length',.01,'cm');unit(['m','meter','meters','metre','metres'],'length',1,'m');unit(['ft','foot','feet','running ft','running foot','running feet'],'length',.3048,'ft');unit(['in','inch','inches'],'length',.0254,'in');
unit(['kg','kilogram','kilograms'],'mass',1,'kg');unit(['g','gram','grams'],'mass',.001,'g');unit(['tonne','tonnes','mt','metric ton','metric tons','metric tonne','metric tonnes'],'mass',1000,'MT');unit(['lb','lbs','pound','pounds'],'mass',.45359237,'lb');
unit(['bar'],'pressure',100000,'bar');unit(['kpa'],'pressure',1000,'kPa');unit(['mpa'],'pressure',1000000,'MPa');unit(['pa'],'pressure',1,'Pa');unit(['psi'],'pressure',6894.757293,'psi');
unit(['l','litre','litres','liter','liters'],'volume',.001,'L');unit(['ml','millilitre','millilitres','milliliter','milliliters'],'volume',.000001,'mL');unit(['m3','cubic meter','cubic meters','cubic metre','cubic metres'],'volume',1,'m³');unit(['ft3','cubic feet','cubic foot'],'volume',.0283168466,'ft³');
unit(['m2','sqm','square meter','square meters','square metre','square metres'],'area',1,'m²');unit(['ft2','sqft','sq ft','square foot','square feet'],'area',.09290304,'ft²');unit(['acre','acres'],'area',4046.8564224,'acre');unit(['hectare','hectares','ha'],'area',10000,'ha');
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const entries=Object.keys(U).sort((a,b)=>b.length-a.length).map(k=>({key:k,...U[k],re:new RegExp('(^|[^a-z0-9])'+esc(k)+'(?=$|[^a-z0-9])','gi')}));
function extractUnits(s){const hits=[];for(const e of entries){e.re.lastIndex=0;let m;while((m=e.re.exec(s))){const start=m.index+m[1].length;if(e.key==='in'&&!/\d\s*$/.test(s.slice(0,start)))continue;hits.push({key:e.key,unit:e,start,end:start+e.key.length});}}hits.sort((a,b)=>a.start-b.start||b.key.length-a.key.length);const out=[];for(const h of hits){if(out.some(x=>h.start<x.end&&x.start<h.end))continue;out.push(h);}return out.sort((a,b)=>a.start-b.start);}
function convertIntent(q){
 const s=String(q||'').toLowerCase().replace(/,/g,'').replace(/²/g,'2').replace(/³/g,'3').replace(/(-?\d+(?:\.\d+)?)(?=[a-z])/g,'$1 ');
 const nm=s.match(/-?\d+(?:\.\d+)?/);if(!nm)return null;
 const value=Number(nm[0]);const units=extractUnits(s);if(!units.length)return null;
 let source=units.find(x=>x.start>=nm.index+nm[0].length)||units[0];
 let target=units.find(x=>x!==source);
 if(!target)return null;
 if(source.unit.dimension!==target.unit.dimension){
  if(source.unit.dimension==='length'&&target.unit.dimension==='area')return {kind:'clarify',reply:'A running foot is a length, while a square foot is an area. To convert running feet into square feet, I need the width in feet. What is the width?'};
  return {kind:'clarify',reply:'Those units measure different quantities, so they cannot be converted directly. Are you trying to calculate something else (for example, area from length × width)?'};
 }
 const result=value*source.unit.factor/target.unit.factor;
 const digits=Math.abs(result)>=100?2:Math.abs(result)>=1?4:6;
 return {kind:'answer',reply:value.toLocaleString('en-IN')+' '+source.unit.label+' = '+result.toLocaleString('en-IN',{maximumFractionDigits:digits})+' '+target.unit.label+'\n\nThis is a direct unit conversion; no equipment efficiency or operating assumptions have been applied.',calculation:{value,from:source.unit.label,to:target.unit.label,result}};
}
function percentage(q){
 const s=q.toLowerCase().replace(/,/g,'');
 let m=s.match(/(-?\d+(?:\.\d+)?)\s*(?:out of|\/|from)\s*(-?\d+(?:\.\d+)?)/);
 if(m){const part=+m[1],total=+m[2];if(total===0)return {kind:'clarify',reply:'The total cannot be zero. Please provide a non-zero total.'};return {kind:'answer',reply:part+' out of '+total+' = '+fmt(part/total*100)+'%\n\nFormula: (part ÷ total) × 100',calculation:{part,total,percentage:part/total*100}};}
 m=s.match(/(-?\d+(?:\.\d+)?)\s+is\s+(?:what\s+)?percent(?:age)?\s+of\s+(-?\d+(?:\.\d+)?)/);
 if(m){const part=+m[1],total=+m[2];if(total===0)return null;return {kind:'answer',reply:part+' is '+fmt(part/total*100)+'% of '+total+'.\n\nFormula: (part ÷ total) × 100',calculation:{part,total,percentage:part/total*100}};}
 m=s.match(/(-?\d+(?:\.\d+)?)\s*%\s*of\s*(-?\d+(?:\.\d+)?)/);
 if(m){const percent=+m[1],base=+m[2],result=percent/100*base;return {kind:'answer',reply:fmt(percent)+'% of '+base+' = '+fmt(result),calculation:{percentage:percent,base,result}};}
 m=s.match(/(-?\d+(?:\.\d+)?)\s*(?:is|equals?)\s*(-?\d+(?:\.\d+)?)\s*%\s*of\s+what/);
 if(m){const part=+m[1],percent=+m[2];if(percent===0)return null;const total=part/(percent/100);return {kind:'answer',reply:part+' is '+fmt(percent)+'% of '+fmt(total)+'.\n\nFormula: part ÷ (percentage ÷ 100)',calculation:{part,percentage:percent,total}};}
 m=s.match(/(-?\d+(?:\.\d+)?)\s*(?:total|maximum|overall)[^\d]{0,30}(-?\d+(?:\.\d+)?)/);
 if(m){const total=+m[1],part=+m[2];if(total===0)return null;return {kind:'answer',reply:part+' out of '+total+' = '+fmt(part/total*100)+'%\n\nFormula: (part ÷ total) × 100',calculation:{part,total,percentage:part/total*100}};}
 m=s.match(/(-?\d+(?:\.\d+)?)\s*(?:gain|achieved|obtained|scored)[^\d]{0,30}(-?\d+(?:\.\d+)?)/);
 if(m){const part=+m[1],total=+m[2];if(total===0)return null;return {kind:'answer',reply:part+' out of '+total+' = '+fmt(part/total*100)+'%\n\nFormula: (part ÷ total) × 100',calculation:{part,total,percentage:part/total*100}};}
 return null;
}
function fmt(n){return Number(n.toFixed(6)).toLocaleString('en-IN',{maximumFractionDigits:6});}
function arithmetic(q,ev){
 const natural=String(q||'').toLowerCase().replace(/,/g,'');
 let diff=natural.match(/difference between (-?\d+(?:\.\d+)?) and (-?\d+(?:\.\d+)?)/);
 if(diff){const a=+diff[1],b=+diff[2],result=Math.abs(a-b);return {kind:'answer',reply:'Difference between '+a+' and '+b+' = '+fmt(result),calculation:{expression:'absolute difference',result}};}
 let sum=natural.match(/sum of (-?\d+(?:\.\d+)?) and (-?\d+(?:\.\d+)?)/);
 if(sum){const a=+sum[1],b=+sum[2],result=a+b;return {kind:'answer',reply:a+' + '+b+' = '+fmt(result),calculation:{expression:'sum',result}};}
 let s=q.toLowerCase().replace(/,/g,'').replace(/what is|calculate|solve|equals|equal to|please/g,' ').replace(/×/g,'*').replace(/÷/g,'/').replace(/(d)s*xs*(d)/g,'$1*$2').trim();
 if(!/^[\d\s.+*/()%^\-]+$/.test(s)||!/[+*/%^-]/.test(s))return null;
 try{const n=ev(s);if(Number.isFinite(n))return {kind:'answer',reply:s+' = '+fmt(n),calculation:{expression:s,result:n}};}catch(_){}
 return null;
}
const stop=new Set('the a an for how much what is calculate calculator please tell me can you want need show find give open use with of my in on to and'.split(' '));
const synonyms={
 'gst':['gst','goods and services tax','tax rate','input tax','output tax','inclusive','exclusive'],
 'percentage':['percentage','percent','%','increase','decrease','difference','growth','change'],
 'motor':['motor','torque','rpm','shaft','horsepower','kw'],
 'concrete':['concrete','rcc','cement','sand','aggregate','mix design','ggbs','fly ash','microsilica'],
 'loan':['loan','emi','interest','installment','repayment','principal'],
 'unit':['unit conversion','convert','conversion','units']
};
function scoreCalculator(q,m){
 const s=q.toLowerCase(),name=(m.name||'').toLowerCase(),cat=(m.cat||'').toLowerCase(),hay=name+' '+cat+' '+(m.f||'').toLowerCase();
 let score=0;
 const words=s.match(/[a-z0-9%]+/g)||[];
 for(const w of words){if(w.length>1&&!stop.has(w)&&hay.includes(w))score+=w.length>5?3:2;}
 if(name&&s.includes(name))score+=20;
 for(const [key,alts] of Object.entries(synonyms)){if(alts.some(a=>s.includes(a))&&(name.includes(key)||cat.includes(key)||hay.includes(key)))score+=4;}
 (m.kw||[]).forEach(re=>{try{if(re.test(s))score+=5;re.lastIndex=0}catch(_){}});
 return score;
}
function calculatorIntent(q,catalog){
 const scored=(catalog||[]).map(m=>({m,score:scoreCalculator(q,m)})).sort((a,b)=>b.score-a.score);
 if(!scored.length||scored[0].score<3)return null;
 const {m,score}=scored[0];if(scored[1]&&scored[1].score===score&&score<6)return {kind:'clarify',reply:'I found a few possible calculators. Could you specify whether you mean '+scored.slice(0,2).map(x=>x.m.name).join(' or ')+'?'};
 const values={},found=[],missing=[];
 (m.in||[]).forEach(input=>{
  if(!input.nl)return;
  try{const re=new RegExp(input.nl,'i');const hit=q.match(re);if(hit){values[input.k]=Number(hit[1]);found.push(input.l+' = '+hit[1]+' '+(input.u||''));}else if(input.d==null&&!input.opts)missing.push(input.l);}catch(_){}
 });
 return {kind:'calculator',calculator:m,values,found,missing,score};
}
function understand(q,catalog,ev){
 const s=String(q||'').trim();if(!s)return {kind:'clarify',reply:'Tell me what you want to calculate.'};
 const cv=convertIntent(s);if(cv)return cv;
 const pc=percentage(s);if(pc)return pc;
 const ar=arithmetic(s,ev);if(ar)return ar;
 const ci=calculatorIntent(s,catalog);if(ci)return ci;
 return {kind:'clarify',reply:'I can help with conversions, percentages, arithmetic and SGRcalc calculators. Tell me the value and unit, or describe the calculation in ordinary words. I will ask for missing inputs instead of guessing.'};
}
return {understand,convertIntent,extractUnits,percentage,calculatorIntent,units:U};
});
