/* MechaniCalc visual explanations: lightweight animated conceptual sketches for calculation views. */
(function(){
'use strict';
if(typeof document==='undefined')return;
const css=`
.mc-motion{animation:mc-rise .42s ease both}
@keyframes mc-rise{from{opacity:0;transform:translateY(9px)}to{opacity:1;transform:translateY(0)}}
.eng-category,.eng-category-title,.eng-tools .li,.rv,.pn{transition:transform .2s ease,border-color .2s ease,box-shadow .2s ease,background-color .2s ease}
@media(hover:hover) and (pointer:fine){
 .eng-category:hover{border-color:var(--ac);box-shadow:0 5px 16px #17232e12}
 .eng-category-title:hover{transform:translateX(2px)}
 .eng-tools .li:hover{transform:translateX(3px)}
 .rv:hover{transform:translateY(-2px)}
}
.mc-explain{margin:14px 0;padding:14px;border:1px solid var(--ln);border-radius:10px;background:var(--pn);animation:mc-rise .35s ease both}
.mc-explain-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px}
.mc-explain-head strong{font-size:14px}
.mc-explain-head span{font-size:11px;color:var(--mut);margin-left:auto}
.mc-explain svg{display:block;width:100%;height:auto;max-height:220px;background:var(--bg);border:1px solid var(--ln);border-radius:7px}
.mc-explain .mc-sketch-label{font:12px 'IBM Plex Sans',sans-serif;fill:var(--ink)}
.mc-explain .mc-line{stroke:var(--ink);stroke-width:2;fill:none;stroke-linecap:round;stroke-linejoin:round}
.mc-explain .mc-accent{stroke:var(--ac);stroke-width:2.5;fill:none;stroke-linecap:round;stroke-linejoin:round}
.mc-explain .mc-fill{fill:var(--key);stroke:var(--ink);stroke-width:1.5}
.mc-explain .mc-flow{stroke:var(--ac);stroke-width:2.5;stroke-dasharray:7 7;fill:none;animation:mc-flow 1.2s linear infinite}
@keyframes mc-flow{to{stroke-dashoffset:-28}}
.mc-explain.paused .mc-flow{animation-play-state:paused}
.mc-explain button{font-size:12px;padding:5px 10px}
@media(prefers-reduced-motion:reduce){.mc-motion,.mc-explain,.mc-explain .mc-flow{animation:none!important}.eng-category,.eng-category-title,.eng-tools .li,.rv,.pn{transition:none!important}}
@media(max-width:520px){.mc-explain{padding:10px}.mc-explain svg{max-height:180px}}
`;
const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function sketch(title){
 const t=title.toLowerCase();
 if(/beam|cantilever|column|buckling/.test(t))return '<path class="mc-line" d="M35 140H365"/><path class="mc-fill" d="M48 140l-13 22h26zM352 140l-13 22h26z"/><path class="mc-line" d="M65 35V105M125 35V105M185 35V105M245 35V105M305 35V105"/><path class="mc-accent" d="M65 105l-6 -10m6 10l6 -10M125 105l-6 -10m6 10l6 -10M185 105l-6 -10m6 10l6 -10M245 105l-6 -10m6 10l6 -10M305 105l-6 -10m6 10l6 -10"/><text class="mc-sketch-label" x="200" y="24" text-anchor="middle">Distributed load / structural response</text><text class="mc-sketch-label" x="200" y="190" text-anchor="middle">Support span and load path</text>';
 if(/shaft|torsion|torque|rotor|motor/.test(t))return '<rect class="mc-fill" x="65" y="83" width="270" height="34" rx="7"/><path class="mc-accent" d="M65 100H25m0 0l12 -8m-12 8l12 8M335 100h40m0 0l-12 -8m12 8l-12 8"/><path class="mc-line" d="M95 65c-24 -22 -24 70 0 48M305 65c24 -22 24 70 0 48"/><text class="mc-sketch-label" x="200" y="40" text-anchor="middle">Rotating shaft</text><text class="mc-sketch-label" x="200" y="155" text-anchor="middle">Power · speed · torque relationship</text>';
 if(/gear/.test(t))return '<circle class="mc-fill" cx="145" cy="100" r="52"/><circle class="mc-fill" cx="255" cy="100" r="32"/><circle class="mc-line" cx="145" cy="100" r="8"/><circle class="mc-line" cx="255" cy="100" r="6"/><path class="mc-accent" d="M105 53l-10 -13m10 13l14 -6M282 72l15 -4m-15 4l4 14"/><text class="mc-sketch-label" x="145" y="178" text-anchor="middle">Driver</text><text class="mc-sketch-label" x="255" y="178" text-anchor="middle">Driven</text>';
 if(/pump|pipe|npsh|hydraulic|cylinder/.test(t))return '<path class="mc-line" d="M35 55v95h85V55M35 55h85"/><path class="mc-line" d="M120 105h55"/><circle class="mc-fill" cx="205" cy="105" r="30"/><path class="mc-accent" d="M191 118l27 -13 -27 -13z"/><path class="mc-line" d="M235 105h130v-55"/><path class="mc-flow" d="M45 130h65l60 0h60h120V58"/><text class="mc-sketch-label" x="78" y="42" text-anchor="middle">Source</text><text class="mc-sketch-label" x="205" y="160" text-anchor="middle">Pump / actuator</text><text class="mc-sketch-label" x="320" y="42" text-anchor="middle">Delivery</text>';
 if(/duct|air|fan|blower|compressor|reynolds/.test(t))return '<path class="mc-fill" d="M30 75h340v55H30z"/><circle class="mc-fill" cx="200" cy="102" r="25"/><path class="mc-line" d="M200 77l7 22 -7 3 -7 -3zM225 102l-22 7 -3 -7 3 -7zM200 127l-7 -22 7 -3 7 3zM175 102l22 -7 3 7 -3 7z"/><path class="mc-flow" d="M40 102h120m80 0h115"/><text class="mc-sketch-label" x="200" y="48" text-anchor="middle">Flow through duct / fan system</text><text class="mc-sketch-label" x="200" y="170" text-anchor="middle">Flow · velocity · pressure relationship</text>';
 if(/spring/.test(t))return '<path class="mc-line" d="M200 25v22l-28 14 56 18 -56 18 56 18 -56 18 28 14v22"/><path class="mc-accent" d="M150 25h100M150 169h100"/><path class="mc-line" d="M200 10v15m0 0l-7 -7m7 7l7 -7"/><text class="mc-sketch-label" x="270" y="102">Load</text><text class="mc-sketch-label" x="200" y="205" text-anchor="middle">Force · deflection · stiffness</text>';
 return '<rect class="mc-fill" x="24" y="72" width="95" height="58" rx="7"/><rect class="mc-fill" x="152" y="72" width="95" height="58" rx="7"/><rect class="mc-fill" x="280" y="72" width="95" height="58" rx="7"/><path class="mc-flow" d="M120 101h30m-8 -7l8 7 -8 7M248 101h30m-8 -7l8 7 -8 7"/><text class="mc-sketch-label" x="71" y="96" text-anchor="middle">Inputs</text><text class="mc-sketch-label" x="71" y="113" text-anchor="middle">Parameters</text><text class="mc-sketch-label" x="199" y="96" text-anchor="middle">Formula</text><text class="mc-sketch-label" x="199" y="113" text-anchor="middle">Model</text><text class="mc-sketch-label" x="327" y="96" text-anchor="middle">Results</text><text class="mc-sketch-label" x="327" y="113" text-anchor="middle">Outputs</text>';
}
function addSketch(host){
 if(host.querySelector(':scope > .mc-explain'))return;
 const heading=host.querySelector('h2,h3,strong');const title=heading?heading.textContent.trim():'Calculation';
 const card=document.createElement('section');card.className='mc-explain';
 card.innerHTML='<div class="mc-explain-head"><strong>Explained sketch</strong><span>Conceptual · not to scale</span><button type="button" aria-pressed="false">Pause motion</button></div><svg viewBox="0 0 400 220" role="img" aria-label="Conceptual engineering sketch for '+esc(title)+'">'+sketch(title)+'</svg><p class="u">Illustrates the physical relationship behind this calculation. Use the formula, assumptions and limits below for the actual calculation; this is not a fabrication or installation drawing.</p>';
 const btn=card.querySelector('button');btn.addEventListener('click',()=>{const paused=card.classList.toggle('paused');btn.textContent=paused?'Play motion':'Pause motion';btn.setAttribute('aria-pressed',String(paused))});
 host.appendChild(card);
}
function scan(){
 document.querySelectorAll('.eng-category,.eng-category-title,.eng-tools .li,.rv,.pn').forEach((el,i)=>{if(!el.dataset.mcAnimated){el.dataset.mcAnimated='1';el.classList.add('mc-motion');el.style.animationDelay=Math.min(i%8,7)*35+'ms'}});
 const main=document.querySelector('#main');if(!main)return;
 const candidates=[...main.querySelectorAll('#report,.eng-calculator,.mc-calculation-result,[data-calculation-result]')];
 candidates.forEach(host=>{if(host.querySelector('.res,.rv,#report,pre,table')||host.id==='report')addSketch(host)});
}
const observer=new MutationObserver(()=>{if(!scan.queued){scan.queued=true;requestAnimationFrame(()=>{scan.queued=false;scan()})}});
function init(){scan();observer.observe(document.querySelector('#main')||document.body,{childList:true,subtree:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
