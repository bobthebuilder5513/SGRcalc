/* MechaniCalc workstation shell. Load AFTER the main inline <script>. Keeps the M registry, run() functions, history, favorites and saved formulas untouched. */
(()=>{
'use strict';
const E=esc,main=document.getElementById('main'),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const IC={home:'M3 11l9-8 9 8M5 10v10h14V10',lib:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',calc:'M6 3h12v18H6zM9 7h6M9 12h2M13 12h2M9 16h2M13 16h2',solve:'M18 5H6l7 7-7 7h12',cmp:'M4 20V10M10 20V4M16 20v-8M22 20H2',stu:'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',conv:'M7 7h13l-3-3M17 17H4l3 3',fx:'M9 4C6 4 6 7 6 9v6c0 2 0 5-3 5M7 12h6M15 8l5 8M20 8l-5 8',his:'M12 7v5l3 2M3 12a9 9 0 1 0 3-6.7M3 3v5h5',star:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',srch:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',back:'M15 6l-6 6 6 6',th:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 3v18',pr:'M7 9V3h10v6M6 17H4v-6h16v6h-2M7 14h10v7H7z',cp:'M9 9h10v11H9zM5 15V4h10',sv:'M5 4h12l2 2v14H5zM8 4v6h7V4M8 20v-6h8v6'};
const ic=(n,c='')=>`<svg class="mx-i ${c}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[n]}"/></svg>`;
const H={home:'home',eng:'library',calc:'calc',solver:'solver',compare:'compare',studio:'studio',conv:'convert',fx:'formulas',his:'history'},K2=Object.fromEntries(Object.entries(H).map(([k,v])=>[v,k]));
const NAV=[['WORKSPACE',[['home','Dashboard','home'],['eng','Library','lib'],['calc','Calculator','calc']]],['ANALYSIS',[['solver','Equation Solver','solve'],['compare','Compare & Graph','cmp'],['studio','Engineering Studio','stu']]],['TOOLS',[['conv','Unit Converter','conv'],['fx','Formula Builder','fx'],['his','History','his']]]];
const TT={};NAV.forEach(([g,a])=>a.forEach(([k,l])=>TT[k]=[g,l]));
const cats=()=>[...new Set(M.map(m=>m.cat))];
const rel=t=>{const n=new Date(),s=new Date(n.getFullYear(),n.getMonth(),n.getDate()),d=new Date(t);return d>=s?'Today':d>=new Date(+s-864e5)?'Yesterday':d.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})};
const head=(t,s,e,a='')=>`<div class="mx-ph"><div>${e?`<div class="mx-eb">${e}</div>`:''}<h1>${t}</h1>${s?`<p>${s}</p>`:''}</div><div class="mx-pa">${a}</div></div>`;
const val=o=>fmt(o[1],o[3]??6);
let lib={q:'',cat:'',fav:false,sort:'az'},hf={q:'',t:'all'},cv={c:'Length',v:'1',a:null},redraw=null,lastRes=null,okFn=null;
/* ---------- health (real: runs every registered regression test) ---------- */
const health=()=>{let p=0,t=0;const f=[];M.forEach(m=>(m.tests||[]).forEach(([i,k,e,x])=>{t++;try{Math.abs(m.run(i).out[k][1]-e)<=x?p++:f.push(m.name)}catch(_){f.push(m.name)}}));return{p,t,f:[...new Set(f)]}};
let HL=health();
/* ---------- fixed input reader (original printed a broken range message) ---------- */
window.readIn=m=>{const v={},miss=[];for(const i of m.in){const el=document.getElementById('f_'+i.k),raw=el.value.trim();if(i.opts){v[i.k]=raw;continue}
 if(raw===''){if(!i.o)miss.push(i.l);v[i.k]=null;continue}
 let x;try{x=window.MCUnits?MCUnits.parseInput(raw.replace(/,/g,''),i.u,ev).value:ev(raw.replace(/,/g,''))}catch(e){throw Error(`${i.l}: ${e.message||'enter a number'}`)}
 if(i.min!=null&&x<i.min)throw Error(`${i.l} must be at least ${i.min}`);
 if(i.integer&&!Number.isInteger(x))throw Error(`${i.l} must be a whole number`);
 if(!i.neg&&(i.z?x<0:x<=0))throw Error(`${i.l} must be ${i.z?'0 or more':'greater than 0'}`);
 if(i.p&&x>100)throw Error(`${i.l} cannot exceed 100 %`);
 if(i.max!=null&&x>i.max)throw Error(`${i.l} cannot exceed ${i.max}`);v[i.k]=x}return{v,miss}};
/* ---------- navigation ---------- */
window.go=t=>{const h='#/'+H[t];location.hash===h?route():location.hash=h};
window.openMod=(id,pre)=>{fx._pre=pre||null;const h='#/tool/'+id;location.hash===h?route():location.hash=h};
const mark=(k,t)=>{$$('#mx-rail a,#mx-tab a').forEach(a=>a.dataset.k===k?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));const [g,l]=TT[k]||[];$('#mx-crumb').innerHTML=`<span class="mx-eb">${g}</span><span>/</span><strong>${E(t||l)}</strong>`;document.title=(t||l)+' · MechaniCalc'};
function note(t,k){const m=$('#mx-msg');m.className='mx-note'+(k?' '+k:'');m.innerHTML=`<span>${E(t)}</span><button class="mx-b" data-nx aria-label="Dismiss message">×</button>`}
function dlg(t,html,ok){okFn=ok||null;$('#mx-dt').textContent=t;$('#mx-db').innerHTML=html;const d=$('#mx-dlg');d.showModal?d.showModal():d.setAttribute('open','')}
function fail(e){main.innerHTML=head('This workspace could not load','','ERROR')+`<div class="mx-alert" role="alert"><strong>${E(e.message||e)}</strong><p>The rest of the application is unaffected. Use the navigation to continue.</p></div>`}
/* ---------- shared click handling for built-in views ---------- */
const clicks=e=>{const t=e.target,q=s=>t.closest(s);let b;
 if(b=q('[data-fav]')){const id=b.dataset.fav;setFavorite(id);const on=favorites().includes(id);$$(`[data-fav="${id}"]`).forEach(x=>{x.setAttribute('aria-pressed',on);x.classList.toggle('on',on);if(x.dataset.lbl)x.querySelector('span').textContent=on?'Favorited':'Add to favorites'});redraw&&redraw();return}
 if(b=q('[data-hi]')){reopen(+b.dataset.hi);return}
 if(b=q('[data-open]')){openMod(b.dataset.open);return}
 if(b=q('[data-gocat]')){lib.cat=b.dataset.gocat;go('eng');return}
 if(q('[data-diag]')){dlg('Regression test report',selfTest());return}
 if(q('[data-print]')){window.print();return}
 if(q('[data-copy]')&&lastRes){const tx=lastRes.m.name+'\n'+lastRes.res.out.map(o=>`${o[0]}: ${val(o)} ${o[2]}`).join('\n');(navigator.clipboard?navigator.clipboard.writeText(tx):Promise.reject()).then(()=>note('Results copied to clipboard.'),()=>note('Copy is not available in this browser context.','warn'));return}
 if(q('[data-save]')&&lastRes){const{m,v,res}=lastRes;log({title:m.name,sum:res.out.slice(0,2).map(o=>`${o[0]} ${val(o)} ${o[2]}`).join(' · '),mod:m.id,vals:v});note('Saved to History.');return}
 if(b=q('[data-del]')){const h=hist();h.splice(+b.dataset.del,1);S.s('mc_hist',h);history();return}
 if(q('[data-clrall]')){dlg('Clear history',`<p>This removes ${hist().length} saved results. Favorites and saved formulas are not affected.</p><div class="mx-pa"><button class="mx-b" data-x>Cancel</button><button class="mx-b pri" data-ok>Clear history</button></div>`,()=>{S.s('mc_hist',[]);history()});return}};
function reopen(i){const x=hist()[i];if(!x)return;if(x.mod)openMod(x.mod,x.vals);else if(x.ex){window._ex=x.ex;go('calc')}else go('fx')}
/* ---------- dashboard (every figure comes from the registry, history or storage) ---------- */
function dash(){
 const h=hist(),f=favorites().filter(id=>M.some(m=>m.id===id)),nf=S.g('mc_fx',[]).length,wk=h.filter(x=>x.t>Date.now()-6048e5).length,cs=cats(),seen=new Set(),rec=[];
 h.forEach((x,i)=>{if(x.mod&&!seen.has(x.mod)&&rec.length<6&&M.some(m=>m.id===x.mod)){seen.add(x.mod);rec.push(i)}});
 const row=(id,sub,hi)=>{const m=M.find(t=>t.id===id);return m?`<button class="mx-row" data-open="${E(id)}"${hi!=null?` data-hi="${hi}"`:''}><span><strong>${E(m.name)}</strong><small>${E(sub||m.cat)}</small></span>${ic('back','mx-fl')}</button>`:''};
 const l=h[0],lt=l?(l.mod?row(l.mod,l.sum,0):`<button class="mx-row" data-hi="0"><span><strong>${E(l.title)}</strong><small>${E(l.sum)}</small></span>${ic('back','mx-fl')}</button>`):`<div class="mx-empty"><strong>Nothing saved yet</strong><p>Run a calculator and choose Save to History. It will appear here.</p><button class="mx-b pri" data-gocat="">Open the Library</button></div>`;
 main.innerHTML=head('Dashboard',new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'}),'WORKSTATION')+
 `<div class="mx-stats">${[[M.length,'Calculators'],[cs.length,'Disciplines'],[h.length,'Saved results'],[wk,'Saved this week'],[f.length,'Favorites'],[nf,'Saved formulas']].map(([n,t])=>`<div class="mx-stat"><b>${n}</b><span>${t}</span></div>`).join('')}</div>
 <div class="mx-two"><div class="mx-stack"><section class="mx-c"><h2 class="mx-h2">Continue where you left off</h2>${lt}</section><section class="mx-c"><h2 class="mx-h2">Recently used calculators</h2>${rec.length?rec.map(i=>row(h[i].mod,h[i].sum,i)).join(''):'<p class="mx-mut">Calculators you save will be listed here.</p>'}</section></div>
 <div class="mx-stack"><section class="mx-c"><h2 class="mx-h2">Calculation engine</h2><div class="mx-big ${HL.f.length?'bad':'good'}">${HL.p}<small> / ${HL.t}</small></div><p class="mx-mut">registered regression tests pass.</p>${HL.f.length?`<p class="mx-bad">Failing: ${HL.f.map(E).join(', ')}</p>`:''}<button class="mx-b" data-diag>View test report</button></section>
 <section class="mx-c"><h2 class="mx-h2">Favorites</h2>${f.length?f.slice(0,6).map(id=>row(id)).join(''):'<p class="mx-mut">Star a calculator in the Library to pin it here.</p>'}</section></div></div>
 <section class="mx-sec"><h2 class="mx-h2">Disciplines</h2><div class="mx-dg">${cs.map(c=>`<button class="mx-chip big" data-gocat="${E(c)}"><span>${E(c)}</span><b>${M.filter(m=>m.cat===c).length}</b></button>`).join('')}</div></section>`;
 main.onclick=clicks}
/* ---------- library ---------- */
function library(){const cs=cats();
 main.innerHTML=head('Library',`${M.length} calculators · ${cs.length} disciplines`,'ENGINEERING')+`<div class="mx-lib"><aside class="mx-flt" aria-label="Filters"><div class="mx-f"><label for="lq">Search</label><input id="lq" class="mx-in" type="search" autocomplete="off" placeholder="Name, formula or keyword" value="${E(lib.q)}"></div><div class="mx-gt">Discipline</div><div id="lc" role="group" aria-label="Discipline" class="mx-cats"></div><label class="mx-chk"><input type="checkbox" id="lf"${lib.fav?' checked':''}> Favorites only</label></aside><section aria-label="Calculators"><div class="mx-bar"><span id="ln" role="status"></span><label class="mx-sr" for="ls">Sort</label><select id="ls" class="mx-in" style="width:auto"><option value="az">Name A–Z</option><option value="cat"${lib.sort==='cat'?' selected':''}>Discipline</option></select></div><div id="lg" class="mx-cards"></div></section></div>`;
 const hay=m=>(m.name+' '+m.cat+' '+m.f+' '+(m.kw||[]).map(r=>r.source).join(' ')).toLowerCase();
 const base=()=>{const t=lib.q.toLowerCase().split(/\s+/).filter(Boolean),f=favorites();return M.filter(m=>t.every(x=>hay(m).includes(x))&&(!lib.fav||f.includes(m.id)))};
 redraw=()=>{const b=base(),f=favorites(),list=b.filter(m=>!lib.cat||m.cat===lib.cat).sort((a,c)=>lib.sort==='cat'?a.cat.localeCompare(c.cat)||a.name.localeCompare(c.name):a.name.localeCompare(c.name));
  $('#lc').innerHTML=[['','All',b.length],...cs.map(c=>[c,c,b.filter(m=>m.cat===c).length])].filter(([c,,n])=>c===''||n>0||c===lib.cat).map(([c,l,n])=>`<button class="mx-chip" data-cat="${E(c)}" aria-pressed="${lib.cat===c}"><span>${E(l)}</span><b>${n}</b></button>`).join('');
  $('#ln').textContent=`${list.length} of ${M.length} calculators`;
  $('#lg').innerHTML=list.length?list.map(m=>{const on=f.includes(m.id);return `<article class="mx-card"><button class="mx-fav${on?' on':''}" data-fav="${E(m.id)}" aria-pressed="${on}" aria-label="Favorite: ${E(m.name)}">${ic('star')}</button><a class="mx-ct" href="#/tool/${E(m.id)}"><span class="mx-eb">${E(m.cat)}</span><strong>${E(m.name)}</strong><code>${E(m.f)}</code><span class="mx-meta">${m.in.length} inputs · ${(m.tests||[]).length} regression test${(m.tests||[]).length===1?'':'s'}</span></a></article>`}).join(''):`<div class="mx-empty"><strong>No calculators match these filters</strong><p>Try fewer words or a broader discipline.</p><button class="mx-b" data-clr>Clear filters</button></div>`};
 main.oninput=e=>{const t=e.target;if(t.id==='lq')lib.q=t.value;else if(t.id==='lf')lib.fav=t.checked;else if(t.id==='ls')lib.sort=t.value;else return;redraw()};
 main.onclick=e=>{const b=e.target.closest('[data-cat]');if(b){lib.cat=b.dataset.cat;redraw();return}if(e.target.closest('[data-clr]')){lib={q:'',cat:'',fav:false,sort:'az'};library();return}clicks(e)};
 redraw()}
/* ---------- calculator workspace ---------- */
function toolView(m,pre={}){const fav=favorites().includes(m.id),as=(m.in||[]);
 const fld=i=>i.opts?`<div class="mx-f"><label for="f_${i.k}">${E(i.l)}</label><select id="f_${i.k}" class="mx-in">${i.opts.map(([v,t])=>`<option value="${E(v)}"${(pre[i.k]??i.d)==v?' selected':''}>${E(t)}</option>`).join('')}</select></div>`:`<div class="mx-f"><label for="f_${i.k}">${E(i.l)}${i.u?` <span class="mx-u">${E(i.u)}</span>`:''}</label><input id="f_${i.k}" class="mx-in mono" inputmode="decimal" autocomplete="off" spellcheck="false" value="${E(pre[i.k]??i.d??'')}" aria-describedby="e_${i.k}"><small id="e_${i.k}" class="mx-err" hidden></small></div>`;
 const G=[['Required inputs','',as.filter(i=>!i.opts&&!i.o&&i.d==null)],['Assumed values','Defaults are applied. Confirm they suit your case.',as.filter(i=>!i.opts&&!i.o&&i.d!=null)],['Options','',as.filter(i=>i.opts)],['Optional','Leave blank to skip.',as.filter(i=>!i.opts&&i.o)]].filter(g=>g[2].length);
 main.innerHTML=head(E(m.name),`<code class="mx-fm">${E(m.f)}</code>`,`<a href="#/library" class="mx-back">${ic('back')}Library</a> · ${E(m.cat)}`,`<button class="mx-b${fav?' on':''}" data-fav="${E(m.id)}" data-lbl aria-pressed="${fav}">${ic('star')}<span>${fav?'Favorited':'Add to favorites'}</span></button><button class="mx-b" data-copy>${ic('cp')}Copy</button><button class="mx-b" data-print>${ic('pr')}Print report</button><button class="mx-b pri" data-save>${ic('sv')}Save to History</button>`)+
 `<div class="mx-ws"><section class="mx-inp" aria-label="Inputs"><div id="pr" class="mx-pr" aria-live="polite"></div>${G.map(([t,s,a])=>`<fieldset class="mx-fs"><legend>${t}</legend>${s?`<p class="mx-mut">${s}</p>`:''}${a.map(fld).join('')}</fieldset>`).join('')}</section><section id="rr" aria-label="Results" aria-live="polite"></section></div>`;
 main.oninput=calc;main.onclick=clicks;calc()}
function calc(){const m=cur,box=document.getElementById('rr');if(!box)return;$$('.mx-err').forEach(x=>x.hidden=true);$$('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));lastRes=null;
 const bad=msg=>{const i=m.in.find(i=>!i.opts&&msg.startsWith(i.l));if(i){const f=document.getElementById('f_'+i.k),e=document.getElementById('e_'+i.k);f.setAttribute('aria-invalid','true');e.textContent=msg;e.hidden=false}$('#pr').innerHTML='<span class="mx-eb">RESULT</span><b>—</b>';box.innerHTML=`<div class="mx-alert" role="alert"><strong>${E(msg)}</strong><p>Correct the highlighted input to see results.</p></div>`};
 let r,res;try{r=readIn(m)}catch(e){return bad(e.message)}
 const need=m.in.filter(i=>!i.opts&&!i.o&&i.d==null),got=need.length-r.miss.length;
 if(r.miss.length){$('#pr').innerHTML='<span class="mx-eb">RESULT</span><b>—</b>';box.innerHTML=`<div class="mx-empty"><strong>${got} of ${need.length} required inputs entered</strong><progress max="${need.length}" value="${got}"></progress><p>Still needed: ${r.miss.map(E).join(', ')}.</p></div>`;return}
 try{res=window.MCWorkbench?MCWorkbench.execute(m,r.v):m.run(r.v)}catch(e){return bad(e.message)}
 lastRes={m,v:r.v,res};const[p0,...rest]=res.out;
 const ref='MC-'+new Date().toISOString().slice(0,10).replace(/-/g,'')+'-'+(Math.abs([...JSON.stringify(r.v)+m.id].reduce((a,c)=>(a*31+c.charCodeAt(0))|0,7))%46656).toString(36).toUpperCase().padStart(3,'0');
 $('#pr').innerHTML=`<span class="mx-eb">${E(p0[0])}</span><b>${val(p0)}</b> <span class="mx-u">${E(p0[2])}</span>`;
 box.innerHTML=`<div class="mx-hero"><span class="mx-eb">${E(p0[0])}</span><div><b>${val(p0)}</b><span>${E(p0[2])}</span></div></div>${rest.length?`<dl class="mx-res">${rest.map(o=>`<div><dt>${E(o[0])}</dt><dd>${val(o)} <span>${E(o[2])}</span></dd></div>`).join('')}</dl>`:''}
 <article id="report" class="mx-c"><h2 class="mx-h2">${E(m.name)} — calculation report</h2><div class="mx-mut"><label>Project <input id="proj" class="mx-in" style="width:220px;display:inline-block" placeholder="Project name"></label> · ${new Date().toLocaleDateString('en-IN')} · Ref ${ref}</div>
 <h3>Inputs</h3><table class="mx-t"><tbody>${m.in.filter(i=>r.v[i.k]!=null&&r.v[i.k]!=='').map(i=>`<tr><th scope="row">${E(i.l)}</th><td class="mono">${i.opts?E(i.opts.find(o=>o[0]==r.v[i.k])?.[1]??r.v[i.k]):fmt(r.v[i.k])}</td><td>${E(i.u||'')}</td></tr>`).join('')}</tbody></table>
 <h3>Formula</h3><pre>${E(m.f)}</pre><h3>Calculation steps</h3><pre>${res.steps.map(E).join('\n')}</pre>
 <h3>Results</h3><table class="mx-t"><tbody>${res.out.map(o=>`<tr><th scope="row">${E(o[0])}</th><td class="mono">${val(o)}</td><td>${E(o[2])}</td></tr>`).join('')}</tbody></table>
 <h3>Assumptions and limitations</h3><ul>${(m.as||[]).map(a=>`<li>${E(a)}</li>`).join('')}</ul><h3>Reference basis</h3><p>${E(m.reference||'General engineering relation; reference validation pending.')}</p><p class="mx-mut">Theoretical result for the stated inputs. Not an engineering approval. Verify material data, duty cycle, code requirements and manufacturer limits before selection or fabrication.</p></article>`}
/* ---------- unit converter ---------- */
function convert(){const un=c=>Object.keys(c==='Temperature'?toK:U[c]);if(!un(cv.c).includes(cv.a))cv.a=un(cv.c)[0];
 const op=(a,s)=>a.map(x=>`<option${x===s?' selected':''}>${E(x)}</option>`).join('');
 main.innerHTML=head('Unit converter','Convert within one physical quantity. Incompatible quantities cannot be mixed.','TOOLS')+`<div class="mx-c mx-cvf"><div class="mx-f"><label for="cc">Quantity</label><select id="cc" class="mx-in">${op(Object.keys(U),cv.c)}</select></div><div class="mx-f"><label for="cvv">Value <span class="mx-u">expressions allowed</span></label><input id="cvv" class="mx-in mono" inputmode="decimal" value="${E(cv.v)}"></div><div class="mx-f"><label for="cca">From</label><select id="cca" class="mx-in">${op(un(cv.c),cv.a)}</select></div></div><div id="cvo" class="mx-c" aria-live="polite"></div>`;
 const out=()=>{const o=$('#cvo');try{const x=ev(cv.v);o.innerHTML=`<table class="mx-t"><thead><tr><th>Unit</th><th>Equivalent value</th></tr></thead><tbody>${un(cv.c).map(u=>`<tr${u===cv.a?' class="mx-sel"':''}><th scope="row">${E(u)}</th><td class="mono">${fmt(conv(cv.c,x,cv.a,u),8)}</td></tr>`).join('')}</tbody></table>`}catch(e){o.innerHTML=`<div class="mx-alert" role="alert"><strong>${E(e.message)}</strong><p>Enter a number or a simple expression such as 2*3.5.</p></div>`}};
 main.oninput=e=>{const t=e.target;if(t.id==='cc'){cv.c=t.value;cv.a=null;convert();$('#cc').focus();return}if(t.id==='cvv')cv.v=t.value;else if(t.id==='cca')cv.a=t.value;else return;out()};out()}
/* ---------- history ---------- */
function history(){const all=hist(),kind=x=>x.mod?'tool':x.ex?'calc':'formula',q=hf.q.toLowerCase();
 const rows=all.map((x,i)=>[x,i]).filter(([x])=>(hf.t==='all'||kind(x)===hf.t)&&(x.title+' '+x.sum).toLowerCase().includes(q));let last='';
 main.innerHTML=head('History',`${all.length} saved result${all.length===1?'':'s'}, newest first`,'TOOLS',all.length?'<button class="mx-b" data-clrall>Clear history</button>':'')+(all.length?`<div class="mx-bar"><div class="mx-f" style="flex:1;margin:0"><label class="mx-sr" for="hq">Search history</label><input id="hq" class="mx-in" type="search" placeholder="Search history" value="${E(hf.q)}"></div><label class="mx-sr" for="ht">Type</label><select id="ht" class="mx-in" style="width:auto">${[['all','All'],['tool','Calculators'],['calc','Calculator keypad'],['formula','Formulas']].map(([v,l])=>`<option value="${v}"${hf.t===v?' selected':''}>${l}</option>`).join('')}</select></div>
 <div class="mx-c">${rows.length?rows.map(([x,i])=>{const d=rel(x.t),g=d!==last?`<h2 class="mx-day">${d}</h2>`:'';last=d;return g+`<div class="mx-hrow"><span><strong>${E(x.title)}</strong><small>${E(x.sum)}</small></span><time>${new Date(x.t).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}</time><button class="mx-b" data-hi="${i}">Reopen</button><button class="mx-b" data-del="${i}" aria-label="Delete ${E(x.title)}">×</button></div>`}).join(''):'<div class="mx-empty"><strong>No entries match</strong><p>Change the search or type filter.</p></div>'}</div>`:`<div class="mx-c"><div class="mx-empty"><strong>No history yet</strong><p>Saved calculator results and keypad calculations appear here and can be reopened with their inputs.</p><button class="mx-b pri" data-gocat="">Open the Library</button></div></div>`);
 main.oninput=e=>{if(e.target.id==='hq')hf.q=e.target.value;else if(e.target.id==='ht')hf.t=e.target.value;else return;const p=e.target.selectionStart,id=e.target.id;history();const n=document.getElementById(id);n.focus();if(p!=null&&n.setSelectionRange)try{n.setSelectionRange(p,p)}catch(_){}};main.onclick=clicks}
/* ---------- unchanged feature views, now inside the new shell ---------- */
function legacy(k){const v=window.MCViews,f={calc:()=>vCalc(),fx:()=>vFx(),compare:()=>v.vCompare(),solver:()=>v.vSolver(),studio:()=>v.vStudio()}[k];if(!f||(!v&&!/^(calc|fx)$/.test(k)))throw Error('Feature scripts are not loaded (units.js, workbench.js, solver.js, charts.js, studio.js, ui.js).');f()}
function route(){main.onclick=main.oninput=null;redraw=null;
 const p=location.hash.replace(/^#\/?/,'').split('?')[0].split('/'),k=p[0]||'home';let key=K2[k]||'home',m=null;
 if(k==='tool'){m=M.find(x=>x.id===decodeURIComponent(p[1]||''));if(!m)key='eng'}
 tab=m?'eng':key;mark(m?'eng':key,m?m.name:null);
 try{if(m){cur=m;toolView(m,fx._pre||{});fx._pre=null}else if(key==='home')dash();else if(key==='eng')library();else if(key==='conv')convert();else if(key==='his')history();else{legacy(key);if(key==='calc'&&window._ex){$('#ex').value=window._ex;$('#ex').dispatchEvent(new Event('input'));window._ex=null}}}catch(e){fail(e)}
 window.scrollTo(0,0);main.focus({preventScroll:true})}
/* ---------- command bar: search the registry or describe a calculation ---------- */
function nl(text){const q=text.toLowerCase().replace(/(\d),(?=\d{3})/g,'$1');let best=null,bs=0;M.forEach(m=>{const s=(m.kw||[]).filter(r=>r.test(q)).length;if(s>bs){bs=s;best=m}});
 if(!best){try{note(`${text} = ${fmt(ev(q),10)}`)}catch(x){note('No matching calculation. Try “torque for 75 kW motor at 1450 RPM”, or browse the Library.','warn')}return}
 const pre={},found=[],need=[];best.in.forEach(i=>{if(i.nl){const r=q.match(new RegExp(i.nl));if(r){pre[i.k]=r[1];found.push(`${i.l} = ${r[1]} ${i.u}`)}}});
 best.in.forEach(i=>{if(!i.opts&&i.d==null&&!i.o&&pre[i.k]==null)need.push(i.l)});
 openMod(best.id,pre);note(`Matched “${best.name}”. Read from your text: ${found.join(', ')||'nothing'}. ${need.length?'Still needed: '+need.join(', ')+'.':'All required inputs found.'}`)}
function cmd(){const i=$('#mx-q'),dd=$('#mx-dd');let items=[],ai=-1;
 const draw=()=>{const q=i.value.trim().toLowerCase();items=q?M.filter(m=>q.split(/\s+/).every(t=>(m.name+' '+m.cat+' '+m.f).toLowerCase().includes(t))).slice(0,7):[];ai=-1;
  dd.hidden=!q;i.setAttribute('aria-expanded',!!q);dd.innerHTML=items.map((m,n)=>`<div role="option" id="o${n}" data-n="${n}"><strong>${E(m.name)}</strong><small>${E(m.cat)}</small></div>`).join('')+(q?`<div role="option" id="oN" data-n="${items.length}"><span>Interpret as a calculation: “${E(i.value)}”</span></div>`:'')};
 const sel=n=>{ai=n;$$('#mx-dd [role=option]').forEach((o,x)=>o.setAttribute('aria-selected',x===n));i.setAttribute('aria-activedescendant',n>=0?(n<items.length?'o'+n:'oN'):'')};
 const run=n=>{const v=i.value;i.value='';draw();if(n>=0&&n<items.length)openMod(items[n].id);else if(v.trim())nl(v)};
 i.oninput=draw;i.onkeydown=e=>{const c=items.length+(i.value.trim()?1:0);if(e.key==='ArrowDown'){e.preventDefault();sel((ai+1)%c)}else if(e.key==='ArrowUp'){e.preventDefault();sel((ai-1+c)%c)}else if(e.key==='Enter'){e.preventDefault();run(ai)}else if(e.key==='Escape'){i.value='';draw()}};
 dd.onmousedown=e=>{e.preventDefault();const o=e.target.closest('[data-n]');if(o)run(+o.dataset.n)};i.onblur=()=>{dd.hidden=true};i.onfocus=draw;
 document.addEventListener('keydown',e=>{if((e.key==='k'&&(e.ctrlKey||e.metaKey))||(e.key==='/'&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))){e.preventDefault();i.focus()}})}
/* ---------- shell ---------- */
const LT='--bg:#eceeed;--pn:#f8f9f8;--p2:#fff;--ink:#161a1e;--mut:#56606a;--ln:#ccd2d5;--ac:#a95a05;--acf:#fff;--acs:#f0a020;--dk:#0d1114;--dkt:#f2b84b;--ok:#1d7a4a;--er:#b3392b;--key:#e2e6e5;--rail:#12161a;color-scheme:light',DK='--bg:#0f1316;--pn:#161c21;--p2:#1c242a;--ink:#e6eaed;--mut:#95a2ac;--ln:#2b353d;--ac:#f0a63a;--acf:#1b1203;--acs:#f0a63a;--dk:#080b0d;--dkt:#f2b84b;--ok:#5fcf93;--er:#ff8d7e;--key:#222c33;--rail:#0a0d0f;color-scheme:dark';
const CSS=`:root:root:root{${LT}}@media(prefers-color-scheme:dark){:root:root:root:not([data-theme=light]){${DK}}}:root:root:root[data-theme=dark]{${DK}}
body.mx{background:var(--bg);background-image:none;color:var(--ink);font:14.5px/1.5 "IBM Plex Sans",system-ui,sans-serif;letter-spacing:0}
.mc-app-layout,body>header,#nlmsg{display:none!important}
:focus-visible{outline:2px solid var(--ac);outline-offset:2px}
.mx-skip{position:absolute;left:-999px;top:8px;z-index:99;background:var(--ac);color:var(--acf);padding:8px 12px;border-radius:4px}.mx-skip:focus{left:8px}
.mx-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
#mx-app{display:grid;grid-template-columns:232px minmax(0,1fr);min-height:100vh}
#mx-rail{position:sticky;top:0;height:100vh;background:var(--rail);color:#c4ccd2;display:flex;flex-direction:column;padding:16px 12px;overflow:auto}
#mx-rail nav{flex:1}
.mx-brand{display:flex;align-items:center;gap:10px;padding:2px 6px 14px;color:#fff;font-weight:600;font-size:17px}
.mx-mark{width:30px;height:30px;border:1.5px solid var(--acs);color:var(--acs);display:grid;place-items:center;font:600 13px "IBM Plex Mono",monospace;border-radius:3px;flex:none}
.mx-grp{font:600 10px "IBM Plex Mono",monospace;letter-spacing:.14em;color:#7d8993;padding:16px 10px 6px}
#mx-rail a{display:flex;align-items:center;gap:11px;padding:9px 10px;border-radius:5px;color:inherit;text-decoration:none;font-size:13.5px;border-left:2px solid transparent}
#mx-rail a:hover{background:#1c2227;color:#fff}#mx-rail a[aria-current=page]{background:#1f262c;color:#fff;border-left-color:var(--acs)}
.mx-i{width:18px;height:18px;flex:none}
.mx-rf{padding-top:10px;border-top:1px solid #222b32;display:grid;gap:8px}
.mx-rf .mx-b{background:transparent;color:#c4ccd2;border-color:#2c363e;justify-content:flex-start}
#mx-hl{font:11px "IBM Plex Mono",monospace;color:#8f9ba5;padding:0 4px}
#mx-col{min-width:0;display:flex;flex-direction:column}
#mx-top{position:sticky;top:0;z-index:20;display:flex;align-items:center;gap:16px;padding:10px 32px;background:var(--pn);border-bottom:1px solid var(--ln)}
#mx-crumb{display:flex;gap:8px;align-items:center;white-space:nowrap;color:var(--mut)}
.mx-cmd{position:relative;flex:1;max-width:560px;margin-left:auto}
.mx-cmd .mx-i{position:absolute;left:11px;top:11px;color:var(--mut)}
#mx-q{width:100%;height:40px;padding:0 12px 0 36px;border:1px solid var(--ln);border-radius:5px;background:var(--p2);color:var(--ink)}
#mx-dd{position:absolute;left:0;right:0;top:44px;background:var(--p2);border:1px solid var(--ln);border-radius:6px;box-shadow:0 14px 30px #0003;z-index:30;overflow:hidden}
#mx-dd [role=option]{padding:9px 12px;display:flex;justify-content:space-between;gap:10px;cursor:pointer}#mx-dd [aria-selected=true],#mx-dd [role=option]:hover{background:var(--key)}
#mx-dd small{color:var(--mut)}
.mx-note{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:12px 32px 0;padding:10px 14px;border:1px solid var(--ln);border-left:3px solid var(--acs);background:var(--pn);border-radius:5px}.mx-note.warn{border-left-color:var(--er)}
#mx-msg:empty{display:none}
#mx-app #main{width:100%;max-width:1400px;margin:0 auto;padding:28px clamp(16px,3vw,40px) 72px;outline:0}
.mx-eb{font:600 10.5px "IBM Plex Mono",monospace;letter-spacing:.13em;color:var(--mut);text-transform:uppercase}
.mx-ph{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:22px;padding-bottom:16px;border-bottom:1px solid var(--ln);background-image:linear-gradient(90deg,var(--ln) 1px,transparent 1px);background-size:24px 100%;background-position:right bottom}
.mx-ph h1{margin:4px 0 2px;font-size:27px;line-height:1.15;letter-spacing:-.4px;font-weight:600}.mx-ph p{margin:0;color:var(--mut)}
.mx-pa{display:flex;gap:8px;flex-wrap:wrap}.mx-back{color:var(--ac);text-decoration:none;display:inline-flex;align-items:center;gap:2px}
.mx-fm,.mx-card code{font:12.5px "IBM Plex Mono",monospace;color:var(--mut)}
.mx-b{display:inline-flex;align-items:center;gap:7px;border:1px solid var(--ln);background:var(--p2);color:var(--ink);border-radius:5px;padding:8px 13px;font:500 13px "IBM Plex Sans",sans-serif;cursor:pointer}
#mx-app .mx-b:hover,#mx-app button:hover{transform:none;box-shadow:none;border-color:var(--ac)}.mx-b.pri{background:var(--ac);color:var(--acf);border-color:var(--ac)}.mx-b.on{border-color:var(--ac);color:var(--ac)}
.mx-c{background:var(--pn);border:1px solid var(--ln);border-radius:6px;padding:18px;box-shadow:none}.mx-h2{margin:0 0 10px;font-size:15px;font-weight:600}
.mx-mut{color:var(--mut)}.mx-bad{color:var(--er)}
.mx-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:1px;background:var(--ln);border:1px solid var(--ln);border-radius:6px;overflow:hidden;margin-bottom:20px}
.mx-stat{background:var(--pn);padding:14px 16px}.mx-stat b{display:block;font:500 28px "IBM Plex Mono",monospace}.mx-stat span{font-size:12px;color:var(--mut)}
.mx-two{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:20px}.mx-stack{display:grid;gap:20px;align-content:start}.mx-sec{margin-top:24px}
.mx-big{font:500 40px "IBM Plex Mono",monospace}.mx-big small{font-size:20px;color:var(--mut)}.mx-big.good{color:var(--ok)}.mx-big.bad{color:var(--er)}
.mx-row,.mx-hrow{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;text-align:left;padding:10px 12px;margin:0 0 6px;background:var(--p2);border:1px solid var(--ln);border-radius:5px;color:var(--ink);cursor:pointer}
.mx-row small,.mx-hrow small{display:block;color:var(--mut)}.mx-fl{transform:rotate(180deg);color:var(--ac)}.mx-hrow{cursor:default}.mx-hrow time{margin-left:auto;color:var(--mut);font:12px "IBM Plex Mono",monospace}.mx-hrow>span{min-width:0;overflow-wrap:anywhere}
.mx-day{font:600 11px "IBM Plex Mono",monospace;letter-spacing:.1em;color:var(--mut);text-transform:uppercase;margin:14px 0 8px}
.mx-dg{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px}
.mx-chip{display:flex;justify-content:space-between;gap:8px;width:100%;padding:8px 11px;background:var(--p2);border:1px solid var(--ln);border-radius:5px;color:var(--ink);cursor:pointer;text-align:left}.mx-chip b{font:12px "IBM Plex Mono",monospace;color:var(--ac)}.mx-chip[aria-pressed=true]{border-color:var(--ac);background:var(--key);font-weight:600}
.mx-lib{display:grid;grid-template-columns:240px minmax(0,1fr);gap:22px;align-items:start}.mx-flt{position:sticky;top:76px;display:grid;gap:10px}.mx-cats{display:grid;gap:5px}
.mx-gt{font:600 10.5px "IBM Plex Mono",monospace;letter-spacing:.13em;color:var(--mut);text-transform:uppercase;margin-top:6px}.mx-chk{display:flex;gap:8px;align-items:center}
.mx-bar{display:flex;gap:10px;align-items:center;justify-content:space-between;margin-bottom:12px;color:var(--mut)}
.mx-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px}
.mx-card{position:relative;background:var(--pn);border:1px solid var(--ln);border-radius:6px}.mx-card:hover{border-color:var(--ac)}
.mx-ct{display:grid;gap:5px;padding:14px 46px 14px 14px;color:inherit;text-decoration:none;height:100%}.mx-ct strong{font-size:14.5px}.mx-card code{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.mx-meta{font-size:11.5px;color:var(--mut)}
.mx-fav{position:absolute;right:8px;top:8px;width:32px;height:32px;display:grid;place-items:center;border:0;background:transparent;color:var(--mut);cursor:pointer;border-radius:5px}.mx-fav.on,.mx-fav.on svg{color:var(--acs);fill:var(--acs)}
.mx-b.on svg{fill:var(--ac)}
.mx-ws{display:grid;grid-template-columns:minmax(300px,420px) minmax(0,1fr);gap:22px;align-items:start}.mx-inp{position:sticky;top:76px;max-height:calc(100vh - 96px);overflow:auto;padding-right:4px}
.mx-pr{background:var(--dk);color:var(--dkt);border-radius:6px;padding:12px 16px;margin-bottom:14px;position:sticky;top:0;z-index:2}.mx-pr .mx-eb{display:block;color:#9fb0bb}.mx-pr b{font:500 26px "IBM Plex Mono",monospace;word-break:break-all}
.mx-fs{border:1px solid var(--ln);border-radius:6px;padding:12px 14px;margin:0 0 14px;background:var(--pn)}.mx-fs legend{font:600 11px "IBM Plex Mono",monospace;letter-spacing:.1em;text-transform:uppercase;color:var(--ac);padding:0 6px}
.mx-f{display:grid;gap:4px;margin-bottom:12px}.mx-f label{font-size:13px;font-weight:500;color:var(--ink)}.mx-u{font:11.5px "IBM Plex Mono",monospace;color:var(--mut);font-weight:400}
.mx-in{height:40px;padding:0 11px;border:1px solid var(--ln);border-radius:5px;background:var(--p2);color:var(--ink);font-size:15px;width:100%;min-width:0}.mx-in.mono{font-family:"IBM Plex Mono",monospace}
.mx-in[aria-invalid=true]{border-color:var(--er);box-shadow:0 0 0 2px #b3392b33}.mx-err{color:var(--er)}
.mx-hero{background:var(--dk);color:var(--dkt);border-radius:6px;padding:18px 22px;margin-bottom:12px}.mx-hero .mx-eb{color:#9fb0bb}.mx-hero div{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.mx-hero b{font:500 clamp(30px,5vw,46px) "IBM Plex Mono",monospace;word-break:break-all}.mx-hero span:last-child{color:#9fb0bb}
.mx-res{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:1px;background:var(--ln);border:1px solid var(--ln);border-radius:6px;overflow:hidden;margin:0 0 16px}.mx-res div{background:var(--pn);padding:11px 14px}.mx-res dt{font-size:12px;color:var(--mut)}.mx-res dd{margin:2px 0 0;font:500 18px "IBM Plex Mono",monospace;word-break:break-all}.mx-res dd span{font-size:12px;color:var(--mut)}
#report h3{margin:16px 0 6px;font:600 11px "IBM Plex Mono",monospace;letter-spacing:.1em;text-transform:uppercase;color:var(--mut)}#report pre{background:var(--p2);border:1px solid var(--ln);border-radius:5px;padding:10px;font:12.5px "IBM Plex Mono",monospace;white-space:pre-wrap;overflow-x:auto}
.mx-t{width:100%;border-collapse:collapse;border:1px solid var(--ln);border-radius:5px}.mx-t th,.mx-t td{padding:8px 12px;border-bottom:1px solid var(--ln);text-align:left;background:transparent;font-weight:400;font-size:14px;text-transform:none;letter-spacing:0;color:var(--ink)}.mx-t thead th{font-weight:600;color:var(--mut)}.mx-t tr.mx-sel td,.mx-t tr.mx-sel th{background:var(--key);font-weight:600}
.mx-empty{padding:22px;border:1px dashed var(--ln);border-radius:6px;text-align:center;display:grid;gap:8px;justify-items:center;color:var(--mut)}.mx-empty strong{color:var(--ink)}.mx-empty p{margin:0}.mx-empty progress{width:60%}
.mx-alert{border:1px solid var(--er);border-left-width:4px;border-radius:5px;padding:12px 16px;background:var(--pn)}.mx-alert p{margin:4px 0 0;color:var(--mut)}
.mx-cvf{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin-bottom:16px}.mx-cvf .mx-f{margin:0}
dialog{width:min(920px,94vw);max-height:88vh;overflow:auto;border:1px solid var(--ln);border-radius:8px;background:var(--pn);color:var(--ink);padding:20px}dialog::backdrop{background:#050a0e99}.mx-dh{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}.mx-dh h2{margin:0;font-size:19px}
#mx-tab{display:none}
@media(max-width:1024px){#mx-app{grid-template-columns:64px minmax(0,1fr)}.mx-l{display:none}#mx-rail{padding:14px 8px}#mx-rail a,.mx-rf .mx-b{justify-content:center}.mx-brand{justify-content:center;padding:2px 0 12px}.mx-two,.mx-lib,.mx-ws{grid-template-columns:1fr}.mx-flt,.mx-inp{position:static;max-height:none}.mx-pr{position:sticky;top:60px}}
@media(max-width:760px){#mx-app{display:block}#mx-rail{display:none}#mx-tab{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:40;background:var(--rail);overflow-x:auto;padding:4px 4px calc(4px + env(safe-area-inset-bottom,0px))}#mx-tab a{flex:1 0 66px;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 4px;color:#aeb8c0;font-size:10.5px;text-decoration:none;border-top:2px solid transparent;white-space:nowrap}#mx-tab a[aria-current=page]{color:#fff;border-top-color:var(--acs)}#mx-app #main{padding:18px 14px 100px}#mx-top{padding:10px 14px}#mx-crumb{display:none}.mx-note{margin:10px 14px 0}.mx-ph h1{font-size:23px}.mx-cmd{max-width:none}}
@media print{#mx-rail,#mx-top,#mx-tab,.mx-note{display:none!important}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}`;
function shell(){document.body.classList.add('mx');const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
 const link=([k,l,i])=>`<a href="#/${H[k]}" data-k="${k}" title="${E(l)}" aria-label="${E(l)}">${ic(i)}<span class="mx-l">${E(l)}</span></a>`,tl=([k,l,i])=>`<a href="#/${H[k]}" data-k="${k}">${ic(i)}<span>${E(l.replace('Equation ','').replace('Engineering ','').replace('Unit ','').replace('Formula Builder','Formulas'))}</span></a>`,all=NAV.flatMap(g=>g[1]);
 const app=document.createElement('div');app.id='mx-app';
 app.innerHTML=`<aside id="mx-rail"><div class="mx-brand"><span class="mx-mark">Mc</span><span class="mx-l">MechaniCalc</span></div><nav aria-label="Main">${NAV.map(([g,a])=>`<div class="mx-grp mx-l">${g}</div>${a.map(link).join('')}`).join('')}</nav><div class="mx-rf"><button id="mx-th" class="mx-b" aria-label="Change theme">${ic('th')}<span class="mx-l"></span></button><div id="mx-hl" class="mx-l"></div></div></aside><div id="mx-col"><header id="mx-top"><div id="mx-crumb"></div><div class="mx-cmd">${ic('srch')}<input id="mx-q" role="combobox" aria-expanded="false" aria-controls="mx-dd" aria-autocomplete="list" autocomplete="off" aria-label="Search calculators or describe a calculation" placeholder="Search, or describe: torque for 75 kW at 1450 RPM   (Ctrl+K)"><div id="mx-dd" role="listbox" hidden></div></div></header><div id="mx-msg" role="status" aria-live="polite"></div></div><nav id="mx-tab" aria-label="Main (mobile)">${all.map(tl).join('')}</nav>`;
 document.body.prepend(app);$('#mx-col').appendChild(main);main.tabIndex=-1;
 const sk=document.createElement('a');sk.href='#';sk.className='mx-skip';sk.textContent='Skip to content';sk.onclick=e=>{e.preventDefault();main.focus()};document.body.prepend(sk);
 const d=document.createElement('dialog');d.id='mx-dlg';d.setAttribute('aria-labelledby','mx-dt');d.innerHTML='<div class="mx-dh"><h2 id="mx-dt"></h2><button class="mx-b" data-x aria-label="Close">×</button></div><div id="mx-db"></div>';document.body.appendChild(d);
 d.onclick=e=>{if(e.target===d||e.target.closest('[data-x]'))d.close();else if(e.target.closest('[data-ok]')){const f=okFn;d.close();f&&f()}};
 $('#mx-msg').onclick=e=>{if(e.target.closest('[data-nx]'))$('#mx-msg').innerHTML=''};
 const TH=['auto','light','dark'];let th=S.g('mx_th','auto');const ap=()=>{th==='auto'?delete document.documentElement.dataset.theme:document.documentElement.dataset.theme=th;$('#mx-th .mx-l').textContent='Theme: '+th};ap();
 $('#mx-th').onclick=()=>{th=TH[(TH.indexOf(th)+1)%3];S.s('mx_th',th);ap()};
 $('#mx-hl').textContent=`Engine ${HL.p}/${HL.t} tests`}
shell();cmd();window.addEventListener('hashchange',route);
location.hash?route():(location.hash='#/home');
})();