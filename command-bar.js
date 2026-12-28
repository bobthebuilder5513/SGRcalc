(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;if(root)root.SGRCommandCore=api;})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
const ALIASES={emi:['loan','loan emi','installment','instalment','monthly payment','monthly loan payment','hafta','loan ka hafta','kist','qist'],gst:['tax','goods and services tax','gst kitna','tax split','cgst','sgst','igst','invoice tax'],torque:['motor torque','shaft torque','motor power torque'],gear:['gearbox','gear ratio','reduction ratio'],current:['motor current','amps','ampere','three phase current'],'concrete-volume':['cement','slab','concrete slab','rcc slab','concrete quantity','slab concrete'],'unit-converter':['convert','unit conversion','feet to metre','running feet','sq ft','square feet'],electricity:['electricity','electric','power bill','electricity bill','bijli bill','light bill','kwh bill','unit bill'],percentage:['percentage','percent','percent change','percentage difference']};
const STOP=new Set(['a','an','the','for','of','to','my','me','how','much','what','is','are','calculate','calculation','please','show','tell','give','in','on','at','with','and','ka','ki','ke','kitna','kitne','kya','hai','mera','meri']);
function norm(s){return String(s||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/₹/g,' rs ').replace(/,/g,'').replace(/[’']/g,'').replace(/[^a-z0-9.%+\-*\/\s]/g,' ').replace(/\b(electrcity|electrisity|eletricity)\b/g,'electricity').replace(/\b(instalement|instalment|installmant)\b/g,'installment').replace(/\s+/g,' ').trim();}
function tokens(s){return norm(s).split(/\s+/).filter(x=>x&&!STOP.has(x));}
function distance(a,b){if(a===b)return 0;if(!a||!b)return Math.max(a.length,b.length);let prev=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const row=[i];for(let j=1;j<=b.length;j++)row[j]=Math.min(row[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=row;}return prev[b.length];}
function similarity(a,b){if(a===b)return 1;if(!a||!b)return 0;return 1-distance(a,b)/Math.max(a.length,b.length);}
function aliasesFor(m){const id=String(m.id||'').toLowerCase(),name=norm(m.name),list=[name,norm(m.cat),norm([m.name,m.cat,m.f||'',...(m.kw||[]).map(x=>x.source||String(x))].join(' '))];Object.entries(ALIASES).forEach(([key,vals])=>{if(id===key||id.startsWith(key+'-')||(key==='gst'&&name.startsWith('gst'))||(key==='percentage'&&name.includes('percentage')))list.push(...vals)});if(id==='emi')list.push('loan ka hafta','5 lakh at 9 percent for 3 years','home loan payment');if(id==='concrete-volume')list.push('cement for slab','how much cement for my slab');return list;}
function score(m,query){const q=norm(query),qt=tokens(q);if(!q||!qt.length)return 0;const id=String(m.id||'').toLowerCase(),name=norm(m.name),cat=norm(m.cat);let best=0;for(const a0 of aliasesFor(m)){const a=norm(a0);if(a===q)best=Math.max(best,1);if(a.includes(q)||q.includes(a))best=Math.max(best,Math.min(.98,.78+Math.min(q.length,a.length)/Math.max(q.length,a.length)*.2));const at=tokens(a);let hits=0;for(const t of qt){let b=0;for(const x of at)b=Math.max(b,similarity(t,x));if(b>=.78)hits+=b;}best=Math.max(best,(hits/qt.length)*.74+(qt.filter(t=>a.includes(t)).length/qt.length)*.18+(name.includes(q)?0.12:0));}
if(qt.some(t=>['electricity','electric','bijli','kwh'].includes(t))&&/advert|click|ctr|campaign|marketing/.test(name+' '+cat))best*=.08;
if(id==='emi'&&/\b(loan|emi|hafta|installment|kist)\b/.test(q))best=Math.max(best,.91);
if(id==='torque'&&/\btorque\b/.test(q))best=Math.max(best,.97);
if(id==='gear'&&/\b(gear|gearbox|reduction|reducer)\b/.test(q))best=Math.max(best,.98);
if(id==='gst'&&/\b(gst|cgst|sgst|igst|tax)\b/.test(q))best=Math.max(best,.9);
if(id==='concrete-volume'&&/\b(slab|pad)\b/.test(q)&&/\b(cement|concrete|volume|quantity|how much)\b/.test(q))best=Math.max(best,.995);else if(id==='concrete-volume'&&/\b(cement|concrete|rcc)\b/.test(q))best=Math.max(best,.84);
if(id==='electricity'&&/\b(electricity|electric|bijli|kwh)\b/.test(q))best=Math.max(best,.9);
return Math.min(1,best);}
function rank(modules,query,limit=3){return(modules||[]).map(module=>({module,score:score(module,query)})).filter(x=>x.score>.12).sort((a,b)=>b.score-a.score||String(a.module.name).localeCompare(String(b.module.name))).slice(0,limit);}
function parseQuery(query,module){const q=norm(query),values={},chips=[];if(module.id==='emi'){const amount=q.match(/(?:₹|rs\.?\s*)?(\d+(?:\.\d+)?)\s*(crore|cr|lakh|lac|lakhs|lacs|k|thousand)?\b/);if(amount){const n=Number(amount[1]),u=amount[2]||'',P=n*(/^(crore|cr)$/.test(u)?1e7:/^(lakh|lac|lakhs|lacs)$/.test(u)?1e5:/^(k|thousand)$/.test(u)?1e3:1);if(P>0)values.P=P;}const rate=q.match(/(\d+(?:\.\d+)?)\s*(?:%|percent|per cent|interest|p\.a\.)/);if(rate)values.a=Number(rate[1]);const years=q.match(/(\d+(?:\.\d+)?)\s*(?:years?|yrs?|year)/),months=q.match(/(\d+(?:\.\d+)?)\s*(?:months?|mos?)/);if(years)values.n=Math.round(Number(years[1])*12);else if(months)values.n=Math.round(Number(months[1]));}
(module.in||[]).forEach(field=>{if(values[field.k]!=null||field.opts)return;if(field.nl){try{const match=q.match(new RegExp(field.nl,'i'));if(match&&match[1]!=null){const v=Number(match[1]);if(Number.isFinite(v))values[field.k]=v;}}catch(_){}}});
(module.in||[]).forEach(field=>{if(values[field.k]!=null)chips.push({key:field.k,label:field.l,unit:field.u||'',value:String(values[field.k])});});
return{values,chips,missing:(module.in||[]).filter(f=>!f.opts&&!f.o&&f.d==null&&values[f.k]==null).map(f=>f.l)};}
function parseConversion(query,unitApi){
 if(!unitApi||typeof unitApi.convert!=='function')return null;
 const m=String(query||'').trim().match(/^\s*([\d,]+(?:\.\d+)?)\s+(.+?)\s+(?:to|in)\s+(.+?)\s*$/i);
 if(!m)return null;
 const value=Number(m[1].replace(/,/g,'')),from=m[2].trim(),to=m[3].trim();
 if(!Number.isFinite(value)||!unitApi.hasUnit(from)||!unitApi.hasUnit(to))return null;
 try{return{value,from,to,result:unitApi.convert(value,from,to)};}catch(_){return null;}
}
function parseArithmetic(query){const s=String(query||'').trim().replace(/,/g,'').replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');if(!/^[\d\s.+\-*\/()%^!]+$/.test(s)||!/\d/.test(s)||!/[+\-*\/%^!]/.test(s)||/!/.test(s))return null;try{const safe=s.replace(/\^/g,'**').replace(/(\d+(?:\.\d+)?)%/g,'($1/100)');if(!/^[\d\s.+\-*\/()%]+$/.test(safe))return null;const value=Function('"use strict";return ('+safe+')')();return Number.isFinite(value)?value:null;}catch(_){return null;}}
return{norm,tokens,distance,similarity,score,rank,parseQuery,parseArithmetic,parseConversion};
});

(function(){
if(typeof document==='undefined')return;
const input=document.getElementById('mx-q'),panel=document.getElementById('mx-dd'),msg=document.getElementById('mx-msg');
if(!input||!panel||!window.SGRCommandCore)return;
const core=window.SGRCommandCore;let current=[],active=-1;
const safe=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function modules(){return typeof M!=='undefined'?M:[];}
function showMessage(s){msg.className='mx-note';msg.innerHTML='<span>'+safe(s)+'</span><button class="mx-b" data-nx aria-label="Dismiss message">×</button>';}
function render(){
 const q=input.value.trim();if(!q){panel.hidden=true;panel.innerHTML='';input.setAttribute('aria-expanded','false');return;}
 const list=core.rank(modules(),q,5);current=list;active=-1;const arithmetic=core.parseArithmetic(q),conversion=core.parseConversion(q,window.MCUnits);
 let html='';
 if(arithmetic!=null)html+='<div role="option" class="sgr-cmd-item"><strong>Calculate expression</strong><small>'+safe(q)+' = '+arithmetic+'</small></div>';if(conversion)html+='<div role="option" class="sgr-cmd-item"><strong>Convert units</strong><small>'+safe(q)+' = '+conversion.result+' '+safe(conversion.to)+'</small></div>';
 if(list.length&&list[0].score>=.48){
  html+=list.slice(0,3).map((x,i)=>'<div role="option" tabindex="0" data-index="'+i+'" aria-selected="false"><strong>'+safe(x.module.name)+'</strong><small>'+safe(x.module.cat)+' · '+Math.round(x.score*100)+'% match · '+(i?'Alternative':'Best match')+'</small></div>').join('');
  const p=core.parseQuery(q,list[0].module);
  if(p.chips.length)html+='<div class="sgr-cmd-chips">'+p.chips.map(c=>'<label class="sgr-cmd-chip">'+safe(c.label)+' <input data-chip="'+safe(c.key)+'" value="'+safe(c.value)+'"> '+safe(c.unit)+'</label>').join('')+'</div>';
  if(p.missing.length)html+='<div class="sgr-cmd-empty">Still needed: '+safe(p.missing.join(', '))+'</div>';
 }else{
  html+='<div class="sgr-cmd-empty">No confident match. Choose a nearby tool instead of opening an unrelated calculator.</div>';
  html+=list.slice(0,3).map((x,i)=>'<div role="option" tabindex="0" data-index="'+i+'"><strong>'+safe(x.module.name)+'</strong><small>'+safe(x.module.cat)+' · possible match</small></div>').join('');
  const nq=core.norm(q);
  if(/\b(bmi|body mass|body weight index)\b/.test(nq)){
   html+='<div class="sgr-cmd-empty">No BMI calculator is registered yet. Closest available: Unit Converter for height/weight units and Formula Builder for BMI = weight ÷ height².</div><button type="button" data-tab="conv">Unit Converter</button> <button type="button" data-tab="fx">Formula Builder</button>';
  }else if(/\b(electricity|electric|bijli|kwh|bill)\b/.test(nq)){
   const cost=modules().find(m=>m.id==='cost');
   if(cost){current=[{module:cost,score:.42}];html+='<div class="sgr-cmd-empty">No dedicated electricity-bill calculator is registered. Closest available: estimate electricity cost per tonne using kWh and tariff.</div><div role="option" data-index="0"><strong>'+safe(cost.name)+'</strong><small>'+safe(cost.cat)+' · electricity kWh and tariff inputs</small></div>';}
   else html+='<div class="sgr-cmd-empty">No dedicated electricity-bill calculator is registered. Browse the available electrical and energy tools.</div>';
  }else if(!list.length)html+='<div class="sgr-cmd-empty">Try “loan ka hafta”, “GST kitna”, “motor torque” or “concrete volume”.</div>';
 }
 panel.innerHTML=html;panel.hidden=false;input.setAttribute('aria-expanded','true');
}
function launch(item){
 const q=input.value.trim();if(!item){const conversion=core.parseConversion(q,window.MCUnits);if(conversion){showMessage(q+' = '+conversion.result+' '+conversion.to);panel.hidden=true;return;}const arithmetic=core.parseArithmetic(q);if(arithmetic!=null){showMessage(q+' = '+arithmetic);panel.hidden=true;return;}render();return;}
 const parsed=core.parseQuery(q,item.module),values={...parsed.values};
 panel.querySelectorAll('[data-chip]').forEach(el=>{const n=Number(el.value);if(Number.isFinite(n))values[el.dataset.chip]=n;});
 if(typeof window.openMod!=='function'){showMessage('Calculator navigation is not ready. Please try again.');return;}
 window.openMod(item.module.id,values);panel.hidden=true;const first=(item.module.in||[]).find(f=>!f.opts&&!f.o&&f.d==null&&(values[f.k]==null||values[f.k]===''));
 if(first)requestAnimationFrame(()=>document.getElementById('f_'+first.k)?.focus());
 showMessage('Opened '+item.module.name+'. '+(first?'Complete the remaining inputs to calculate.':'All required values were detected; results use the registered deterministic formula.'));
}
input.oninput=render;input.onfocus=render;input.onblur=()=>setTimeout(()=>{if(!panel.contains(document.activeElement))panel.hidden=true;},120);
input.onkeydown=e=>{
 if(e.key==='Escape'){panel.hidden=true;input.setAttribute('aria-expanded','false');return;}
 const options=[...panel.querySelectorAll('[data-index]')];
 if(e.key==='ArrowDown'&&options.length){e.preventDefault();active=(active+1)%options.length;options[active].focus();}
 if(e.key==='Enter'){e.preventDefault();if(current.length&&current[0].score>=.48)launch(current[0]);else{const conversion=core.parseConversion(input.value,window.MCUnits),arithmetic=core.parseArithmetic(input.value);if(conversion||arithmetic!=null)launch(null);else render();}}
};
panel.addEventListener('mousedown',e=>{const tab=e.target.closest('[data-tab]')?.dataset.tab;if(tab){e.preventDefault();location.hash='#/'+(tab==='conv'?'convert':'formulas');panel.hidden=true;return;}const el=e.target.closest('[data-index]');if(el){e.preventDefault();launch(current[Number(el.dataset.index)]);}});
panel.addEventListener('input',e=>{if(e.target.matches('[data-chip]'))e.target.dataset.edited='1';});
panel.addEventListener('keydown',e=>{const option=e.target.closest('[data-index]');if(!option)return;const opts=[...panel.querySelectorAll('[data-index]')],idx=opts.indexOf(option);if(e.key==='Enter'){e.preventDefault();launch(current[idx]);}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();opts[(idx+(e.key==='ArrowDown'?1:opts.length-1))%opts.length]?.focus();}});
document.addEventListener('keydown',e=>{const tag=document.activeElement?.tagName;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();input.focus();input.select();render();}else if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!['INPUT','TEXTAREA','SELECT'].includes(tag)){e.preventDefault();input.focus();}});
document.addEventListener('click',e=>{if(e.target.closest('[data-nx]')){msg.innerHTML='';msg.className='';}if(!e.target.closest('.mx-cmd'))panel.hidden=true;});
window.addEventListener('hashchange',()=>{panel.hidden=true;msg.innerHTML='';msg.className='';input.value='';});
const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
if(Speech&&!document.getElementById('sgr-mic')){const b=document.createElement('button');b.id='sgr-mic';b.type='button';b.className='mx-b';b.title='Voice search';b.setAttribute('aria-label','Voice search');b.textContent='🎙';input.parentElement.appendChild(b);b.addEventListener('click',()=>{const rec=new Speech();rec.lang='en-IN';rec.interimResults=false;rec.onresult=e=>{input.value=e.results[0][0].transcript;render();};rec.start();});}
const st=document.createElement('style');st.textContent='.mx-cmd{flex:1 1 420px;max-width:720px;min-width:210px}#mx-q{height:48px}#mx-dd .sgr-cmd-item{display:block;padding:10px 12px;border-bottom:1px solid var(--ln);cursor:pointer}.sgr-cmd-item:hover,.sgr-cmd-item:focus{background:var(--bg)}.sgr-cmd-item strong{display:block}.sgr-cmd-item small{display:block;color:var(--mut);font-size:11px}.sgr-cmd-chips{display:flex;gap:7px;flex-wrap:wrap;padding:9px}.sgr-cmd-chip{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--ac);border-radius:20px;padding:5px 8px;font-size:11px}.sgr-cmd-chip input{width:82px;padding:4px}.sgr-cmd-empty{padding:10px 12px;color:var(--mut);font-size:12px}#sgr-mic{margin-left:6px;min-width:40px;height:39px}';
document.head.appendChild(st);
})();
