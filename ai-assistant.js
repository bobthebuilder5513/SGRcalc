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
 <div class="sgr-ai-head"><div><strong>SGR AI Assistant</strong><small>Natural-language help · calculations · calculator discovery</small></div><button class="sgr-ai-close" type="button" aria-label="Close assistant">×</button></div>
 <div class="sgr-ai-state" id="sgr-ai-state">Offline intelligence ready · no API key required</div>
 <div class="sgr-ai-log" id="sgr-ai-log" aria-live="polite"></div>
 <form class="sgr-ai-form" id="sgr-ai-form"><input id="sgr-ai-input" autocomplete="off" placeholder="What do you want to calculate?" aria-label="Ask SGRcalc"><button type="submit">Send</button></form>`;
document.body.append(panel);
const launch=document.createElement('button');launch.id='sgr-ai-launch';launch.type='button';launch.innerHTML='<span>✦</span>Ask SGR AI';launch.setAttribute('aria-expanded','false');document.body.append(launch);
const log=panel.querySelector('#sgr-ai-log'),input=panel.querySelector('#sgr-ai-input'),state=panel.querySelector('#sgr-ai-state');
function add(text,who='bot',actions=[]){const el=document.createElement('div');el.className='sgr-ai-msg '+who;el.textContent=text;if(actions.length){const box=document.createElement('div');box.className='sgr-ai-actions';actions.forEach(a=>{const b=document.createElement('button');b.type='button';b.textContent=a.label;b.addEventListener('click',a.run);box.append(b)});el.append(box)}log.append(el);log.scrollTop=log.scrollHeight}
function norm(s){return String(s||'').toLowerCase().replace(/[^a-z0-9.%₹\s+-]/g,' ').replace(/\s+/g,' ').trim()}
function openCalculator(result){
 const m=result.calculator,values=result.values||{};
 const details=[];
 if(result.found?.length)details.push('Inputs understood: '+result.found.join(', ')+'.');
 if(result.missing?.length)details.push('Still required: '+result.missing.join(', ')+'.');
 const detail=details.join('\n');
 add('I matched this to '+m.name+' ('+m.cat+').'+(detail?'\n'+detail:'')+'\n\nI will open the registered calculator and prefill any values I could safely identify.','bot',[{label:'Open '+m.name,run:()=>{if(typeof window.openMod==='function')window.openMod(m.id,values);close()}}]);
}
function ask(q){
 add(q,'user');
 state.textContent='Local intelligence · ready';
 const core=window.SGRAssistantCore;
 if(!core){add('The local assistant module did not load. Refresh the page and try again.');state.textContent='Assistant module unavailable';return;}
 const result=core.understand(q,window.M||[],window.ev);
 if(result.kind==='answer'){add(result.reply);return;}
 if(result.kind==='clarify'){add(result.reply);return;}
 if(result.kind==='calculator'){openCalculator(result);return;}
 add('I could not interpret that request yet. Try describing the quantity, the values you know, and what you want to find.');
}
function close(){panel.classList.remove('open');launch.setAttribute('aria-expanded','false')}
launch.addEventListener('click',()=>{const on=!panel.classList.contains('open');panel.classList.toggle('open',on);launch.setAttribute('aria-expanded',String(on));if(on)input.focus()});
panel.querySelector('.sgr-ai-close').addEventListener('click',close);
panel.querySelector('#sgr-ai-form').addEventListener('submit',e=>{e.preventDefault();const q=input.value.trim();if(!q)return;input.value='';ask(q)});
add('Hello! I can understand everyday calculation requests, convert units, work out percentages and find calculators in SGRcalc. You do not need to phrase your question in a special format. If an input is missing, I will ask rather than guess.');
})();
