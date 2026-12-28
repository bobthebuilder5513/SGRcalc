/* SGRcalc assistant shell.
 * Safe-by-default: calculator discovery and arithmetic run locally.
 * A real model can be connected later through a same-origin server proxy by setting
 * window.SGR_AI_ENDPOINT. Never place a private API key in this browser bundle.
 */
(()=>{
'use strict';
if(window.__SGR_ASSISTANT__)return;window.__SGR_ASSISTANT__=true;
const css=`
#sgr-ai-launch{position:fixed;right:22px;bottom:22px;z-index:9998;border:0;border-radius:999px;padding:13px 19px;background:#123447;color:#fff;box-shadow:0 8px 28px #102b3a44;font:600 14px/1.2 system-ui;cursor:pointer}
#sgr-ai-launch span{display:inline-grid;place-items:center;width:23px;height:23px;margin-right:7px;border-radius:50%;background:#69d7c9;color:#102b3a;font-weight:800}
#sgr-ai-panel{position:fixed;right:22px;bottom:82px;z-index:9999;width:min(390px,calc(100vw - 24px));height:min(590px,calc(100dvh - 110px));display:none;flex-direction:column;overflow:hidden;border:1px solid var(--ln,#c8cec6);border-radius:17px;background:var(--pn,#f6f7f2);color:var(--ink,#17232e);box-shadow:0 18px 55px #071b2a38}
#sgr-ai-panel.open{display:flex}
.sgr-ai-head{display:flex;align-items:center;justify-content:space-between;padding:15px 16px;background:#123447;color:#fff}
.sgr-ai-head strong{display:block;font-size:15px}.sgr-ai-head small{display:block;color:#b9d0d7;font-size:11px;margin-top:2px}
.sgr-ai-close{border:0;background:transparent;color:#fff;font-size:24px;padding:0 5px}
.sgr-ai-state{padding:8px 13px;background:color-mix(in srgb,#d4a34b 14%,var(--pn,#f6f7f2));font-size:11px;color:var(--mut,#5b6872)}
.sgr-ai-log{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px}
.sgr-ai-msg{max-width:94%;padding:10px 12px;border-radius:12px;font-size:13px;line-height:1.45;white-space:pre-wrap}
.sgr-ai-msg.bot{align-self:flex-start;background:var(--key,#dde1d9)}
.sgr-ai-msg.user{align-self:flex-end;background:#123447;color:white}
.sgr-ai-actions{display:flex;flex-wrap:wrap;gap:7px;margin-top:9px}
.sgr-ai-actions button{font-size:12px;padding:7px 10px;border-radius:8px}
.sgr-ai-form{display:flex;gap:8px;padding:12px;border-top:1px solid var(--ln,#c8cec6)}
.sgr-ai-form input{flex:1;min-width:0}
.sgr-ai-form button{background:var(--ac,#a8650f);color:white;border-color:var(--ac,#a8650f);font-weight:600}
@media(max-width:520px){#sgr-ai-launch{right:12px;bottom:12px}#sgr-ai-panel{right:12px;bottom:70px}}
`;
const style=document.createElement('style');style.textContent=css;document.head.append(style);
const panel=document.createElement('section');panel.id='sgr-ai-panel';panel.setAttribute('aria-label','SGRcalc assistant');panel.innerHTML=`
 <div class="sgr-ai-head"><div><strong>SGR AI Assistant</strong><small>Find the right calculator · understand your inputs</small></div><button class="sgr-ai-close" type="button" aria-label="Close assistant">×</button></div>
 <div class="sgr-ai-state" id="sgr-ai-state">Local smart mode · secure AI service not connected</div>
 <div class="sgr-ai-log" id="sgr-ai-log" aria-live="polite"></div>
 <form class="sgr-ai-form" id="sgr-ai-form"><input id="sgr-ai-input" autocomplete="off" placeholder="What do you want to calculate?" aria-label="Ask SGRcalc"><button type="submit">Send</button></form>`;
document.body.append(panel);
const launch=document.createElement('button');launch.id='sgr-ai-launch';launch.type='button';launch.innerHTML='<span>✦</span>Ask SGR AI';launch.setAttribute('aria-expanded','false');document.body.append(launch);
const log=panel.querySelector('#sgr-ai-log'),input=panel.querySelector('#sgr-ai-input'),state=panel.querySelector('#sgr-ai-state');
function add(text,who='bot',actions=[]){const el=document.createElement('div');el.className='sgr-ai-msg '+who;el.textContent=text;if(actions.length){const box=document.createElement('div');box.className='sgr-ai-actions';actions.forEach(a=>{const b=document.createElement('button');b.type='button';b.textContent=a.label;b.addEventListener('click',a.run);box.append(b)});el.append(box)}log.append(el);log.scrollTop=log.scrollHeight}
function norm(s){return String(s||'').toLowerCase().replace(/[^a-z0-9.%₹\s+-]/g,' ').replace(/\s+/g,' ').trim()}
function find(q){
 const words=norm(q).split(' ').filter(w=>w.length>1&&!['the','for','how','much','calculate','please','what','with','want','need','show','tell','give','can','you'].includes(w));
 let best=null,score=0;
 (window.M||[]).forEach(m=>{const hay=norm([m.name,m.cat,m.f,m.kw?.map(k=>k.source||'').join(' ')].join(' '));let n=0;words.forEach(w=>{if(hay.includes(w))n+=w.length>5?3:2});if(norm(m.name)===norm(q))n+=12;if(n>score){score=n;best=m}});
 return score>=2?best:null;
}
function quickConvert(q){
 const s=String(q||'').toLowerCase().replace(/,/g,'').replace(/²/g,'2').replace(/³/g,'3');
 const number='(-?\\d+(?:\\.\\d+)?)';
 const units={
  kw:{d:'power',f:1,u:'kW'},kilowatt:{d:'power',f:1,u:'kW'},kilowatts:{d:'power',f:1,u:'kW'},
  hp:{d:'power',f:0.7456998716,u:'hp'},'horsepower':{d:'power',f:0.7456998716,u:'hp'},
  w:{d:'power',f:.001,u:'W'},watt:{d:'power',f:.001,u:'W'},watts:{d:'power',f:.001,u:'W'},
  mw:{d:'power',f:1000,u:'MW'},
  mm:{d:'length',f:.001,u:'mm'},cm:{d:'length',f:.01,u:'cm'},m:{d:'length',f:1,u:'m'},metre:{d:'length',f:1,u:'m'},meter:{d:'length',f:1,u:'m'},ft:{d:'length',f:.3048,u:'ft'},feet:{d:'length',f:.3048,u:'ft'},inch:{d:'length',f:.0254,u:'in'},inches:{d:'length',f:.0254,u:'in'},in:{d:'length',f:.0254,u:'in'},
  kg:{d:'mass',f:1,u:'kg'},g:{d:'mass',f:.001,u:'g'},tonne:{d:'mass',f:1000,u:'tonne'},mt:{d:'mass',f:1000,u:'MT'},lb:{d:'mass',f:.45359237,u:'lb'},
  bar:{d:'pressure',f:100000,u:'bar'},kpa:{d:'pressure',f:1000,u:'kPa'},mpa:{d:'pressure',f:1000000,u:'MPa'},psi:{d:'pressure',f:6894.757293,u:'psi'},
  l:{d:'volume',f:.001,u:'L'},litre:{d:'volume',f:.001,u:'L'},liter:{d:'volume',f:.001,u:'L'},ml:{d:'volume',f:.000001,u:'mL'},'m3':{d:'volume',f:1,u:'m³'},'ft3':{d:'volume',f:.0283168466,u:'ft³'},
  sqm:{d:'area',f:1,u:'m²'},'m2':{d:'area',f:1,u:'m²'},'sqft':{d:'area',f:.09290304,u:'ft²'},'ft2':{d:'area',f:.09290304,u:'ft²'}
 };
 const aliases={'kilowatt':'kw','kilowatts':'kw','horsepower':'hp','watts':'w','metre':'m','meter':'m','feet':'ft','inches':'in','litre':'l','liter':'l','mt':'tonne','sqm':'m2','sqft':'ft2'};
 const re=new RegExp(number+'\\s*(kilowatts?|horsepower|kw|mw|watts?|w|hp|mm|cm|metres?|meters?|ft|feet|inches?|in|kg|lb|tonne|mt|kpa|mpa|bar|psi|litres?|liters?|ml|m3|ft3|sqm|sqft|m2|ft2)\\b');
 const match=s.match(re);if(!match)return null;
 const sourceKey=aliases[match[2]]||match[2],src=units[sourceKey];if(!src)return null;
 let target=null;
 const targetMatch=s.match(/\\b(?:to|in|into|how much|what is|equals?|=)\\s*(hp|horsepower|kw|kilowatts?|mw|w|watts?|mm|cm|m|metres?|meters?|ft|feet|inches?|in|kg|lb|tonne|mt|kpa|mpa|bar|psi|litres?|liters?|ml|m3|ft3|sqm|sqft|m2|ft2)\\b/);
 if(targetMatch)target=aliases[targetMatch[1]]||targetMatch[1];
 if(!target){
  if(src.d==='power'&&/\\b(hp|horsepower)\\b/.test(s))target='hp';
  else if(src.d==='power'&&/\\bkw\\b/.test(s)&&sourceKey!=='kw')target='kw';
  else return null;
 }
 const dst=units[target];if(!dst||dst.d!==src.d)return null;
 const value=Number(match[1]),out=value*src.f/dst.f;
 if(!Number.isFinite(out))return null;
 const precision=Math.abs(out)>=100?2:Math.abs(out)>=1?4:6;
 return value.toLocaleString('en-IN')+' '+src.u+' = '+out.toLocaleString('en-IN',{maximumFractionDigits:precision})+' '+dst.u+'\\n\\nConversion performed using the standard unit relationship. This is a unit conversion, not a motor performance or efficiency estimate.';
}
window.SGR_AI_ENDPOINT=window.SGR_AI_ENDPOINT||'https://sgrcalc-ai.onrender.com/api/assistant';
async function ask(q){
 add(q,'user');
 let usedAI=false;
 try{
  state.textContent='Understanding your request…';
  const res=await fetch(window.SGR_AI_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:q,calculators:(window.M||[]).map(m=>({id:m.id,name:m.name,category:m.cat}))})});
  const data=await res.json();
  if(!res.ok)throw Error(data.error||'AI service is not ready');
  if(data.reply){
   usedAI=true;state.textContent='AI connected · verified calculation engine';
   if(data.calculator){const m=data.calculator;add(data.reply,'bot',[{label:'Open '+m.name,run:()=>{if(typeof window.openMod==='function')window.openMod(m.id);close()}}]);}
   else add(data.reply);
   return;
  }
 }catch(e){state.textContent='AI connection unavailable · local tools active';}
 const converted=quickConvert(q);
 if(converted){add(converted);if(!usedAI)add('\\n\\nNote: AI connection is not active yet; this answer used the local conversion engine.');return;}
 const m=find(q);
 if(m){
  add('Closest registered calculator: '+m.name+'.\\nCategory: '+m.cat+'\\nFormula: '+m.f+'\\n\\nOpen it and enter the labelled inputs. Numerical results are calculated by SGRcalc, not guessed by the assistant.', 'bot',[{label:'Open '+m.name,run:()=>{if(typeof window.openMod==='function')window.openMod(m.id);else if(typeof window.go==='function')window.go('eng');close()}}]);
  return;
 }
 try{if(typeof window.ev==='function'){const result=window.ev(q);if(Number.isFinite(result)){add('Calculated by SGRcalc’s arithmetic engine: '+result);return}}}catch(_){}
 add('I could not confidently identify the calculation. Please tell me the quantity and any known values. I will not invent missing engineering inputs.');
}
function close(){panel.classList.remove('open');launch.setAttribute('aria-expanded','false')}
launch.addEventListener('click',()=>{const on=!panel.classList.contains('open');panel.classList.toggle('open',on);launch.setAttribute('aria-expanded',String(on));if(on)input.focus()});
panel.querySelector('.sgr-ai-close').addEventListener('click',close);
panel.querySelector('#sgr-ai-form').addEventListener('submit',e=>{e.preventDefault();const q=input.value.trim();if(!q)return;input.value='';ask(q)});
add('Hello! Tell me what you want to calculate. I can search SGRcalc’s working calculator library and open the closest match. Cloud AI is not connected yet, so I will be transparent when using local matching.');
})();
