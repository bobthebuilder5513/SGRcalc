/* MechaniCalc workstation shell. Load AFTER the main inline <script>. Keeps the M registry, run() functions, history, favorites and saved formulas untouched. */
(()=>{
'use strict';
const E=esc,main=document.getElementById('main'),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const IC={home:'M3 11l9-8 9 8M5 10v10h14V10',lib:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',calc:'M6 3h12v18H6zM9 7h6M9 12h2M13 12h2M9 16h2M13 16h2',solve:'M18 5H6l7 7-7 7h12',cmp:'M4 20V10M10 20V4M16 20v-8M22 20H2',stu:'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',conv:'M7 7h13l-3-3M17 17H4l3 3',fx:'M9 4C6 4 6 7 6 9v6c0 2 0 5-3 5M7 12h6M15 8l5 8M20 8l-5 8',his:'M12 7v5l3 2M3 12a9 9 0 1 0 3-6.7M3 3v5h5',star:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',srch:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',back:'M15 6l-6 6 6 6',th:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 3v18',pr:'M7 9V3h10v6M6 17H4v-6h16v6h-2M7 14h10v7H7z',cp:'M9 9h10v11H9zM5 15V4h10',sv:'M5 4h12l2 2v14H5zM8 4v6h7V4M8 20v-6h8v6'};
const ic=(n,c='')=>`<svg class="mx-i ${c}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[n]}"/></svg>`;
const H={home:'home',eng:'library',calc:'calc',solver:'solver',compare:'compare',studio:'studio',conv:'convert',fx:'formulas',his:'history'},K2=Object.fromEntries(Object.entries(H).map(([k,v])=>[v,k]));
const NAV=[['WORKSPACE',[['home','Home','home'],['eng','Categories','lib'],['calc','Basic Calculator','calc']]],['ANALYSIS',[['solver','Equation Solver','solve'],['compare','Compare & Graph','cmp'],['studio','Engineering Studio','stu']]],['TOOLS',[['conv','Unit Converter','conv'],['fx','Formula Builder','fx'],['his','History','his']]]];
const TT={};NAV.forEach(([g,a])=>a.forEach(([k,l])=>TT[k]=[g,l]));
const cats=()=>[...new Set(M.map(m=>m.cat))];
const LEGACY_CATEGORY_MAP=Object.freeze({
 'Electrical Machines':['electrical-electronics','Electrical Machines'],
 Motors:['mechanical-engineering','Motors & Drives'],
 Gearbox:['mechanical-engineering','Gearboxes & Power Transmission'],
 Bearings:['mechanical-engineering','Bearings & Lubrication'],
 Airflow:['mechanical-engineering','HVAC & Airflow'],
 Pumps:['mechanical-engineering','Pumps & Hydraulics'],
 'Shaft Design':['mechanical-engineering','Machine Design'],
 'Structural Mechanics':['civil-structural','Structural Analysis'],
 Fasteners:['mechanical-engineering','Machine Design'],
 'Machine Elements':['mechanical-engineering','Machine Design'],
 Drives:['mechanical-engineering','Gearboxes & Power Transmission'],
 Gears:['mechanical-engineering','Gearboxes & Power Transmission'],
 Hydraulics:['mechanical-engineering','Pumps & Hydraulics'],
 Pneumatics:['mechanical-engineering','Pumps & Hydraulics'],
 'Fluid Mechanics':['mechanical-engineering','Pumps & Hydraulics'],
 Compressors:['mechanical-engineering','HVAC & Airflow'],
 'Thermal Engineering':['mechanical-engineering','Thermodynamics & Heat Transfer'],
 Drying:['chemical-process','Drying & Evaporation'],
 'Grinding Mills':['manufacturing-industry','Grinding & Milling'],
 'Bulk Handling':['manufacturing-industry','Material Handling'],
 Fabrication:['manufacturing-industry','Welding & Fabrication'],
 'Pressure Equipment':['chemical-process','Process Safety Calculations'],
 Rotordynamics:['mechanical-engineering','Machine Design'],
 GST:['finance','GST & Indirect Tax'],
 'GST & Indirect Tax':['finance','GST & Indirect Tax'],
 'Income Tax & Direct Tax':['finance','Income Tax & Direct Tax'],
 'Banking & Deposits':['finance','Banking & Deposits'],
 'Insurance & Risk':['finance','Insurance & Risk'],
 'Payroll & Compensation':['finance','Payroll & Compensation'],
 Finance:['finance','Loans & EMI'],
 'Loans & EMI':['finance','Loans & EMI'],
 Costing:['finance','Costing, Pricing & Profit'],
 'Interest & Investments':['finance','Investments & Returns'],
 'Business Finance & Cash Flow':['finance','Business Finance & Cash Flow'],
 'Accounting & Bookkeeping':['finance','Accounting & Bookkeeping'],
 'Inventory & Working Capital':['business-management','Inventory & Working Capital'],
 'Percentages & Ratios':['mathematics','Percentages & Ratios'],
 'Fractions & Proportions':['mathematics','Fractions & Proportions'],
 Trigonometry:['mathematics','Trigonometry'],
 'Statistics & Probability':['mathematics','Statistics & Probability'],
 Algebra:['mathematics','Algebra'],
 'Geometry & Mensuration':['mathematics','Geometry & Mensuration'],
 'Sales & Revenue':['business-management','Sales & Revenue'],
 'Marketing Metrics':['business-management','Marketing Metrics'],
 'Procurement & Vendor Analysis':['business-management','Procurement & Vendor Analysis'],
 'Concrete & Reinforcement':['construction-architecture','Concrete & Reinforcement'],
 'Masonry & Walls':['construction-architecture','Masonry & Walls'],
 'Flooring & Tiling':['construction-architecture','Flooring & Tiling'],
 'Earthwork & Quantity Surveying':['civil-structural','Earthwork & Quantity Surveying'],
 'Water & Drainage':['civil-structural','Water & Drainage'],
 'Roads & Pavements':['civil-structural','Roads & Pavements'],
 'Foundations & Geotechnical':['civil-structural','Foundations & Geotechnical'],
 'Structural Analysis':['civil-structural','Structural Analysis'],
 'Concrete Technology':['civil-structural','Concrete Technology'],
 'RCC & Structural Design':['civil-structural','RCC & Structural Design'],
 'Economics':['finance','Economics'],
 'Foreign Exchange & Trade Finance':['finance','Foreign Exchange & Trade Finance'],
 'Operations & Productivity':['business-management','Operations & Productivity'],
 'Project Management':['business-management','Project Management'],
 'Business Planning':['business-management','Business Planning'],
 'Human Resources':['business-management','Human Resources'],
 'Painting & Finishes':['construction-architecture','Painting & Finishes']
});
const mainCategoryOf=m=>LEGACY_CATEGORY_MAP[m.cat]?.[0]||null;
const subcategoryOf=m=>LEGACY_CATEGORY_MAP[m.cat]?.[1]||null;
const categoryCatalog=()=>window.MCCategories||[];
const rel=t=>{const n=new Date(),s=new Date(n.getFullYear(),n.getMonth(),n.getDate()),d=new Date(t);return d>=s?'Today':d>=new Date(+s-864e5)?'Yesterday':d.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})};
const head=(t,s,e,a='')=>`<div class="mx-ph"><div>${e?`<div class="mx-eb">${e}</div>`:''}<h1>${t}</h1>${s?`<p>${s}</p>`:''}</div><div class="mx-pa">${a}</div></div>`;
const val=o=>fmt(o[1],o[3]??6);
let lib={q:'',cat:'',subcat:'',catQ:'',industryQ:'',fav:false,sort:'az'},hf={q:'',t:'all'},cv={c:'Length',v:'1',a:null},redraw=null,lastRes=null,okFn=null;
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
const mark=(k,t)=>{$$('#mx-nav a').forEach(a=>a.dataset.k===k?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));const [g,l]=TT[k]||[];document.title=(t||l||'Calculators')+' · SGRcalc'};
function note(t,k){const m=$('#mx-msg');m.className='mx-note'+(k?' '+k:'');m.innerHTML=`<span>${E(t)}</span><button class="mx-b" data-nx aria-label="Dismiss message">×</button>`}
function dlg(t,html,ok){okFn=ok||null;$('#mx-dt').textContent=t;$('#mx-db').innerHTML=html;const d=$('#mx-dlg');d.showModal?d.showModal():d.setAttribute('open','')}
function fail(e){main.innerHTML=head('This workspace could not load','','ERROR')+`<div class="mx-alert" role="alert"><strong>${E(e.message||e)}</strong><p>The rest of the application is unaffected. Use the navigation to continue.</p></div>`}
/* ---------- shared click handling for built-in views ---------- */
const clicks=e=>{const t=e.target,q=s=>t.closest(s);let b;
 if(b=q('[data-fav]')){const id=b.dataset.fav;setFavorite(id);const on=favorites().includes(id);$$(`[data-fav="${id}"]`).forEach(x=>{x.setAttribute('aria-pressed',on);x.classList.toggle('on',on);if(x.dataset.lbl)x.querySelector('span').textContent=on?'Favorited':'Add to favorites'});redraw&&redraw();return}
 if(q('[data-reset]')){m.in.forEach(i=>{const el=document.getElementById('f_'+i.k);if(el)el.value=i.d??(i.opts?i.opts[0]?.[0]??'':'')});const mode=document.getElementById('f_'+(m.ui?.modeKey||'__none'));if(mode)mode.dispatchEvent(new Event('input',{bubbles:true}));else calc();return}
 if(b=q('[data-hi]')){reopen(+b.dataset.hi);return}
 if(b=q('[data-open]')){openMod(b.dataset.open);return}
 if(b=q('[data-gocat]')){lib.cat=b.dataset.gocat;lib.subcat='';lib.q='';lib.catQ='';lib.industryQ='';go('eng');return}
 if(q('[data-diag]')){dlg('Regression test report',selfTest());return}
 if(q('[data-print]')){window.print();return}
 if(q('[data-copy]')&&lastRes){const tx=lastRes.m.name+'\n'+lastRes.res.out.map(o=>`${o[0]}: ${val(o)} ${o[2]}`).join('\n');(navigator.clipboard?navigator.clipboard.writeText(tx):Promise.reject()).then(()=>note('Results copied to clipboard.'),()=>note('Copy is not available in this browser context.','warn'));return}
 if(q('[data-save]')&&lastRes){const{m,v,res}=lastRes;log({title:m.name,sum:res.out.slice(0,2).map(o=>`${o[0]} ${val(o)} ${o[2]}`).join(' · '),mod:m.id,vals:v});note('Saved to History.');return}
 if(b=q('[data-del]')){const h=hist();h.splice(+b.dataset.del,1);S.s('mc_hist',h);history();return}
 if(q('[data-clrall]')){dlg('Clear history',`<p>This removes ${hist().length} saved results. Favorites and saved formulas are not affected.</p><div class="mx-pa"><button class="mx-b" data-x>Cancel</button><button class="mx-b pri" data-ok>Clear history</button></div>`,()=>{S.s('mc_hist',[]);history()});return}};
function reopen(i){const x=hist()[i];if(!x)return;if(x.mod)openMod(x.mod,x.vals);else if(x.ex){window._ex=x.ex;go('calc')}else go('fx')}
/* ---------- dashboard (every figure comes from the registry, history or storage) ---------- */
function dash(){
 const rows=categoryCatalog();
 const cards=rows.map(cat=>{const items=M.filter(m=>mainCategoryOf(m)===cat.id);const search=(cat.name+' '+cat.description+' '+cat.subcategories.join(' ')).toLowerCase();return `<button type="button" class="mx-industry-card" data-gocat="${E(cat.id)}" data-search="${E(search)}"><span class="mx-industry-status">${items.length?items.length+' ACTIVE TOOLS':'CATALOGUE · IN DEVELOPMENT'}</span><strong>${E(cat.name)}</strong><small>${cat.subcategories.length} subcategories · ${items.length} working calculators</small><span class="mx-industry-open">Explore subcategories →</span></button>`}).join('');
 main.innerHTML=head('SGRcalc',`A universal calculator workspace. Start with everyday calculations or browse the main categories and their subcategories.`,'SGRCALC · UNIVERSAL CALCULATOR')+
 `<section class="mx-featured-tools" aria-label="Quick calculators">
 <button type="button" class="mx-featured-tool" data-go-basic><span class="mx-featured-icon">＋</span><span><strong>Basic Calculator</strong><small>Arithmetic, percentages, powers and scientific functions.</small></span><b>Open calculator →</b></button>
 <button type="button" class="mx-featured-tool" data-go-gst><span class="mx-featured-icon">%</span><span><strong>GST Calculator</strong><small>Calculate taxable value, CGST, SGST, IGST and invoice total.</small></span><b>Open GST calculator →</b></button>
 </section>
 <div class="mx-home-count"><strong>${M.length} working calculators</strong><span>${(window.MCCalculatorBacklog||[]).length.toLocaleString('en-IN')} planned calculator entries · released only after implementation and testing.</span></div>
 <div class="mx-industry-home-tools"><div class="mx-f"><label for="mx-industry-home-q">Search main categories and subcategories</label><input id="mx-industry-home-q" class="mx-in" type="search" autocomplete="off" placeholder="Try Finance, GST, Loans, Mechanical, Concrete, Solar…"></div><span id="mx-industry-home-count">${rows.length} main categories</span></div>
 <div id="mx-industry-grid" class="mx-industry-grid">${cards}</div>`;
 main.oninput=e=>{if(e.target.id!=='mx-industry-home-q')return;const q=e.target.value.trim().toLowerCase().split(/\s+/).filter(Boolean);let shown=0;$$('#mx-industry-grid .mx-industry-card').forEach(card=>{const hay=card.dataset.search||'';const visible=q.every(t=>hay.includes(t));card.hidden=!visible;if(visible)shown++});$('#mx-industry-home-count').textContent=`${shown} matching main categories`};
 main.onclick=e=>{if(e.target.closest('[data-go-basic]')){go('calc');return}if(e.target.closest('[data-go-gst]')){openMod('gst');return}clicks(e)};
}

/* ---------- library ---------- */
function library(){
 const rows=categoryCatalog(),backlog=window.MCCalculatorBacklog||[];
 main.innerHTML=head('Calculator categories',`Browse one main category, choose a subcategory, and search within that area. GST, loans, economics, accounting and costing are grouped under Finance.`,'SGRCALC · CATEGORY LIBRARY')+
 `<div class="mx-library-tools"><div class="mx-f"><label for="lq">Search all working calculators</label><input id="lq" class="mx-in" type="search" autocomplete="off" placeholder="Search calculator name, formula or keyword" value="${E(lib.q)}"></div><label class="mx-chk"><input type="checkbox" id="lf"${lib.fav?' checked':''}> Favorites only</label><label class="mx-sort">Sort <select id="ls" class="mx-in"><option value="az">Name A–Z</option><option value="cat"${lib.sort==='cat'?' selected':''}>Subcategory</option></select></label></div>
 <section class="mx-industry-browser mx-filter-grid" aria-label="Category filters">
 <div class="mx-f"><label for="lcat">Main category</label><select id="lcat" class="mx-in"></select></div>
 <div class="mx-f"><label for="lsub">Subcategory</label><select id="lsub" class="mx-in" disabled></select></div>
 <div class="mx-f"><label for="lcq">Search within selection</label><input id="lcq" class="mx-in" type="search" autocomplete="off" placeholder="Choose a category first" value="${E(lib.catQ)}" disabled></div>
 <p id="mx-cat-desc" class="mx-category-description">Choose a main category to narrow the calculator list. You can also search all calculators above.</p>
 </section>
 <div class="mx-list-head"><strong id="ln" role="status"></strong><span>Only implemented calculators open. Planned entries remain in the build backlog until formulas and tests are complete.</span></div><div id="lg" class="mx-list" aria-label="Available calculators"></div>`;
 const hay=m=>(m.name+' '+m.cat+' '+(categoryCatalog().find(c=>c.id===mainCategoryOf(m))?.name||'')+' '+(subcategoryOf(m)||'')+' '+m.f+' '+(m.kw||[]).map(r=>r.source).join(' ')).toLowerCase();
 const base=()=>{const t=lib.q.toLowerCase().split(/\s+/).filter(Boolean),f=favorites();return M.filter(m=>!!mainCategoryOf(m)&&!!subcategoryOf(m)&&t.every(x=>hay(m).includes(x))&&(!lib.fav||f.includes(m.id)))};
 redraw=()=>{
  const b=base(),f=favorites(),localTerms=lib.catQ.toLowerCase().split(/\s+/).filter(Boolean),selected=rows.find(c=>c.id===lib.cat);
  const list=b.filter(m=>(!lib.cat||mainCategoryOf(m)===lib.cat)&&(!lib.subcat||subcategoryOf(m)===lib.subcat)&&localTerms.every(x=>hay(m).includes(x))).sort((a,c)=>lib.sort==='cat'?String(subcategoryOf(a)||'').localeCompare(String(subcategoryOf(c)||''))||a.name.localeCompare(c.name):a.name.localeCompare(c.name));
  $('#lcat').innerHTML=[['','All categories'],...rows.map(cat=>[cat.id,cat.name])].map(([id,label])=>`<option value="${E(id)}">${E(label)}</option>`).join('');
  $('#lcat').value=lib.cat;
  $('#lsub').innerHTML=(selected?[['','All subcategories'],...selected.subcategories.map(sub=>[sub,sub])]:[['','Choose a main category']]).map(([id,label])=>`<option value="${E(id)}">${E(label)}</option>`).join('');
  $('#lsub').disabled=!selected;$('#lsub').value=selected?lib.subcat:'';
  $('#lcq').disabled=!selected;$('#lcq').placeholder=selected?'Search working calculators in '+selected.name:'Choose a category first';
  $('#mx-cat-desc').textContent=selected?selected.description:'Choose a main category to narrow the calculator list. You can also search all calculators above.';
  $('#ln').textContent=`${list.length} working calculators shown · ${M.length} currently implemented`;
  const plannedList=selected&&lib.subcat?backlog.filter(p=>p.categoryId===selected.id&&p.subcategory===lib.subcat&&localTerms.every(x=>(p.name+' '+p.subcategory).toLowerCase().includes(x))):[];
  const workingHtml=list.map(m=>{const on=f.includes(m.id);return `<div class="mx-list-row"><a class="mx-list-link" href="#/tool/${E(m.id)}"><span class="mx-list-cat">${E(mainCategoryOf(m))} · ${E(subcategoryOf(m))}</span><strong>${E(m.name)}</strong><code>${E(m.f)}</code><small>${m.in.length} inputs</small></a><button class="mx-fav${on?' on':''}" data-fav="${E(m.id)}" aria-pressed="${on}" aria-label="Favorite: ${E(m.name)}">${ic('star')}</button><a class="mx-open" href="#/tool/${E(m.id)}">Open calculator →</a></div>`}).join('');
  const plannedHtml=plannedList.length?`<div class="mx-planned-heading"><strong>Planned calculators</strong><span>Not functional yet · ${plannedList.length} in this subcategory</span></div>`+plannedList.map(p=>`<div class="mx-planned-row"><span><strong>${E(p.name)}</strong><small>${E(p.subcategory)}</small></span><b>PLANNED</b></div>`).join(''):'';
  const emptyHtml=!list.length&&!plannedList.length?`<div class="mx-empty"><strong>${selected?(lib.subcat?'No calculators match this subcategory search.':'Choose a subcategory to inspect its planned calculator list.'):'No calculators match these filters.'}</strong><p>Planned entries are tracked separately and cannot be run until implemented and tested.</p><button class="mx-b" data-clr>Clear filters</button></div>`:'';
  $('#lg').innerHTML=workingHtml+plannedHtml+emptyHtml;
 };
 const filterChange=e=>{const t=e.target,id=t.id;let start=null,end=null;try{start=t.selectionStart;end=t.selectionEnd}catch(_){}
  if(id==='lq')lib.q=t.value;else if(id==='lcat'){lib.cat=t.value;lib.subcat='';lib.catQ=''}else if(id==='lsub')lib.subcat=t.value;else if(id==='lcq')lib.catQ=t.value;else if(id==='lf')lib.fav=t.checked;else if(id==='ls')lib.sort=t.value;else return;
  redraw();const next=document.getElementById(id);if(next){next.focus();if(start!=null&&next.setSelectionRange)try{next.setSelectionRange(start,end)}catch(_){}}
 };
 main.oninput=e=>{if(e.target.tagName!=='SELECT'&&e.target.type!=='checkbox')filterChange(e)};
 main.onchange=filterChange;
 main.onclick=e=>{if(e.target.closest('[data-clr]')){lib={q:'',cat:'',subcat:'',catQ:'',industryQ:'',fav:false,sort:'az'};library();return}clicks(e)};
 redraw();
}

/* ---------- calculator workspace ---------- */
function toolView(m,pre={}){
 const fav=favorites().includes(m.id),as=(m.in||[]);
 const fld=i=>i.opts?`<div class="mx-f" data-field="${E(i.k)}"><label for="f_${i.k}">${E(i.l)}</label><select id="f_${i.k}" class="mx-in">${i.opts.map(([v,t])=>`<option value="${E(v)}"${(pre[i.k]??i.d)==v?' selected':''}>${E(t)}</option>`).join('')}</select></div>`:`<div class="mx-f" data-field="${E(i.k)}"><label for="f_${i.k}">${E(i.l)}${i.u?` <span class="mx-u">${E(i.u)}</span>`:''}</label><input id="f_${i.k}" class="mx-in mono" inputmode="decimal" autocomplete="off" spellcheck="false" value="${E(pre[i.k]??i.d??'')}" aria-describedby="e_${i.k}"><small id="e_${i.k}" class="mx-err" hidden></small></div>`;
 const ordered=m.ui?.modeFields?[...as.filter(i=>i.opts),...as.filter(i=>!i.opts)]:[...as.filter(i=>!i.opts&&!i.o&&i.d==null),...as.filter(i=>!i.opts&&!i.o&&i.d!=null),...as.filter(i=>i.opts),...as.filter(i=>!i.opts&&i.o)];
 const required=as.filter(i=>!i.opts&&!i.o&&i.d==null).length;
 main.innerHTML=head(E(m.name),`<code class="mx-fm">${E(m.f)}</code>`,`<a href="#/home" class="mx-back">${ic('back')}All calculators</a> · ${E(m.cat)}`,`<button class="mx-b" data-reset>Reset</button><button class="mx-b${fav?' on':''}" data-fav="${E(m.id)}" data-lbl aria-pressed="${fav}">${ic('star')}<span>${fav?'Favorited':'Favorite'}</span></button><button class="mx-b" data-copy>${ic('cp')}Copy</button><button class="mx-b" data-print>${ic('pr')}Print</button><button class="mx-b pri" data-save>${ic('sv')}Save result</button>`)+
 `<div class="mx-workbench">
  <section class="mx-input-panel" aria-label="Calculator inputs">
   <div class="mx-panel-heading"><h2>1. ${m.ui?.modeFields?'Choose inputs':'Enter values'}</h2><p>${m.ui?.intro||`${as.length} inputs · ${required} required · Optional values can be left blank.`}</p></div>
   <div class="mx-fields">${ordered.map(fld).join('')}</div>
  </section>
  <section id="rr" class="mx-output-panel" aria-label="Calculation results" aria-live="polite">
   <div class="mx-panel-heading"><h2>2. Calculation result</h2><p>Updates when all required values are entered.</p></div>
   <div class="mx-result-empty"><strong>Waiting for required values</strong><p>Enter the values on the left. Your result will appear here.</p></div>
  </section>
 </div>`;
 const applyMode=()=>{if(!m.ui?.modeFields)return;const mode=document.getElementById('f_'+m.ui.modeKey)?.value,shown=m.ui.modeFields[mode]||[];as.forEach(i=>{const el=main.querySelector('[data-field="'+i.k+'"]');if(el)el.hidden=!shown.includes(i.k)})};
 main.oninput=e=>{if(e.target.id==='f_'+(m.ui?.modeKey||'__none'))applyMode();calc()};main.onclick=clicks;applyMode();calc()
}

function calc(){const m=cur,box=document.getElementById('rr');if(!box)return;$$('.mx-err').forEach(x=>x.hidden=true);$$('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));lastRes=null;
 const bad=msg=>{const i=m.in.find(i=>!i.opts&&msg.startsWith(i.l));if(i){const f=document.getElementById('f_'+i.k),e=document.getElementById('e_'+i.k);f.setAttribute('aria-invalid','true');e.textContent=msg;e.hidden=false}box.innerHTML=`<div class="mx-alert" role="alert"><strong>${E(msg)}</strong><p>Correct the highlighted input to see the result.</p></div>`};
 let r,res;try{r=readIn(m)}catch(e){return bad(e.message)}
 const need=m.in.filter(i=>!i.opts&&!i.o&&i.d==null),got=need.length-r.miss.length;
 if(r.miss.length){box.innerHTML=`<div class="mx-result-empty"><strong>${got} of ${need.length} required inputs entered</strong><p>Still needed: ${r.miss.map(E).join(', ')}.</p></div>`;return}
 try{res=window.MCWorkbench?MCWorkbench.execute(m,r.v):m.run(r.v)}catch(e){return bad(e.message)}
 lastRes={m,v:r.v,res};const[p0,...rest]=res.out;
 const ref='MC-'+new Date().toISOString().slice(0,10).replace(/-/g,'')+'-'+(Math.abs([...JSON.stringify(r.v)+m.id].reduce((a,c)=>(a*31+c.charCodeAt(0))|0,7))%46656).toString(36).toUpperCase().padStart(3,'0');
 box.innerHTML=`<div class="mx-output-heading"><span>RESULT</span><small>${res.out.length} calculated values</small></div>
 <div class="mx-hero"><span class="mx-eb">MAIN RESULT · ${E(p0[0])}</span><div><b>${val(p0)}</b><span>${E(p0[2])}</span></div></div>
 ${rest.length?`<div class="mx-secondary-results"><h3>Other calculated values</h3><dl class="mx-res">${rest.map(o=>`<div><dt>${E(o[0])}</dt><dd>${val(o)} <span>${E(o[2])}</span></dd></div>`).join('')}</dl></div>`:''}
 <details id="report" class="mx-report"><summary>Calculation details, inputs and assumptions</summary>
 <div class="mx-report-body"><p class="mx-mut">Ref ${ref} · ${new Date().toLocaleDateString('en-IN')}</p>
 <h3>Inputs used</h3><table class="mx-t"><tbody>${m.in.filter(i=>r.v[i.k]!=null&&r.v[i.k]!=='').map(i=>`<tr><th scope="row">${E(i.l)}</th><td class="mono">${i.opts?E(i.opts.find(o=>o[0]==r.v[i.k])?.[1]??r.v[i.k]):fmt(r.v[i.k])}</td><td>${E(i.u||'')}</td></tr>`).join('')}</tbody></table>
 <h3>Formula</h3><pre>${E(m.f)}</pre><h3>Calculation steps</h3><pre>${res.steps.map(E).join('\\n')}</pre>
 <h3>All results</h3><table class="mx-t"><tbody>${res.out.map(o=>`<tr><th scope="row">${E(o[0])}</th><td class="mono">${val(o)}</td><td>${E(o[2])}</td></tr>`).join('')}</tbody></table>
 <h3>Assumptions and limitations</h3><ul>${(m.as||[]).map(a=>`<li>${E(a)}</li>`).join('')}</ul><h3>Reference basis</h3><p>${E(m.reference||'General engineering relation; reference validation pending.')}</p>
 <p class="mx-mut">Theoretical result for the stated inputs. Not an engineering approval. Verify material data, duty cycle, code requirements and manufacturer limits before selection or fabrication.</p></div></details>`}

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
function route(){main.onclick=main.oninput=main.onchange=null;redraw=null;
 const p=location.hash.replace(/^#\/?/,'').split('?')[0].split('/'),k=p[0]||'library';let key=K2[k]||'home',m=null;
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
/* ---------- clean, visible navigation and layout ---------- */
const CSS=`
:root{--bg:#f3f5f4;--pn:#fff;--p2:#fff;--ink:#18232b;--mut:#5b6871;--ln:#d8dfe1;--ac:#a85d0a;--acf:#fff;--dk:#14212a;--dkt:#ffd27c;--ok:#1d7a4a;--er:#b3392b;color-scheme:light}
:root[data-theme=dark]{--bg:#11171b;--pn:#192229;--p2:#202b33;--ink:#e7ecef;--mut:#9ba8b0;--ln:#34414a;--ac:#f0aa45;--acf:#211607;--dk:#080d10;--dkt:#ffd27c;--ok:#5fcf93;--er:#ff8d7e;color-scheme:dark}
*{box-sizing:border-box}body.mx{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 "IBM Plex Sans",system-ui,sans-serif;letter-spacing:0}
.mc-app-layout,body>header,#nlmsg{display:none!important}
:focus-visible{outline:2px solid var(--ac);outline-offset:2px}
.mx-skip{position:absolute;left:-999px;top:8px;z-index:99;background:var(--ac);color:var(--acf);padding:8px 12px}.mx-skip:focus{left:8px}
.mx-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
#mx-app{min-height:100vh;display:block}
#mx-col{min-width:0}
#mx-top{position:sticky;top:0;z-index:30;display:flex;align-items:center;gap:20px;flex-wrap:wrap;padding:12px clamp(16px,3vw,42px);background:var(--pn);border-bottom:1px solid var(--ln)}
.mx-brand{display:flex;align-items:center;gap:9px;color:var(--ink);font-weight:700;font-size:17px;white-space:nowrap;text-decoration:none}
.mx-mark{width:30px;height:30px;border:1.5px solid var(--ac);color:var(--ac);display:grid;place-items:center;font:600 13px "IBM Plex Mono",monospace;border-radius:3px}
#mx-nav{display:flex;align-items:center;gap:3px;flex:1;min-width:300px;overflow-x:auto}
#mx-nav a{display:inline-flex;align-items:center;gap:6px;padding:8px 10px;border-radius:5px;color:var(--mut);text-decoration:none;font-size:13px;white-space:nowrap}
#mx-nav a:hover,#mx-nav a[aria-current=page]{background:var(--bg);color:var(--ink)}
#mx-nav a[aria-current=page]{font-weight:600;box-shadow:inset 0 -2px var(--ac)}
#mx-nav .mx-i{width:16px;height:16px}
.mx-cmd{position:relative;flex:0 1 300px;min-width:210px}
.mx-cmd .mx-i{position:absolute;left:11px;top:11px;color:var(--mut)}
#mx-q{width:100%;height:39px;padding:0 12px 0 36px;border:1px solid var(--ln);border-radius:5px;background:var(--p2);color:var(--ink)}
#mx-dd{position:absolute;left:0;right:0;top:44px;background:var(--p2);border:1px solid var(--ln);border-radius:6px;box-shadow:0 14px 30px #0003;z-index:40;overflow:hidden}
#mx-dd [role=option]{padding:9px 12px;display:flex;justify-content:space-between;gap:10px;cursor:pointer}#mx-dd [aria-selected=true],#mx-dd [role=option]:hover{background:var(--bg)}#mx-dd small{color:var(--mut)}
#mx-th{flex:none;border:1px solid var(--ln);background:var(--p2);color:var(--ink);border-radius:5px;padding:8px;cursor:pointer}
#mx-msg:empty{display:none}.mx-note{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:12px auto 0;padding:10px 14px;max-width:1450px;border:1px solid var(--ln);border-left:3px solid var(--ac);background:var(--pn)}
#mx-app #main{width:100%;max-width:1450px;margin:0 auto;padding:28px clamp(16px,3vw,42px) 70px;outline:0}
.mx-ph{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:22px;padding-bottom:15px;border-bottom:1px solid var(--ln)}
.mx-ph h1{margin:3px 0;font-size:28px;line-height:1.2;letter-spacing:-.4px;font-weight:650}.mx-ph p{margin:0;color:var(--mut)}
.mx-eb{font:600 10.5px "IBM Plex Mono",monospace;letter-spacing:.13em;color:var(--mut);text-transform:uppercase}
.mx-pa{display:flex;gap:7px;flex-wrap:wrap}.mx-back{color:var(--ac);text-decoration:none;display:inline-flex;align-items:center;gap:3px}
.mx-fm{font:12.5px "IBM Plex Mono",monospace;color:var(--mut)}
.mx-b{display:inline-flex;align-items:center;gap:7px;border:1px solid var(--ln);background:var(--p2);color:var(--ink);border-radius:5px;padding:8px 12px;font:500 13px "IBM Plex Sans",sans-serif;cursor:pointer}
.mx-b:hover,#mx-app button:hover{border-color:var(--ac)}.mx-b.pri{background:var(--ac);color:var(--acf);border-color:var(--ac)}.mx-b.on{border-color:var(--ac);color:var(--ac)}
.mx-i{width:18px;height:18px;flex:none}
.mx-mut{color:var(--mut)}.mx-bad{color:var(--er)}
.mx-library-tools{display:flex;align-items:end;gap:18px;flex-wrap:wrap;margin-bottom:16px}.mx-library-tools>.mx-f{flex:1 1 380px;margin:0}.mx-library-tools .mx-in{max-width:700px}.mx-chk{display:flex;gap:8px;align-items:center;padding:9px 0}.mx-sort{display:flex;align-items:center;gap:8px;color:var(--mut);font-size:13px}.mx-sort .mx-in{width:auto;min-width:150px}
.mx-category-strip{display:flex;gap:7px;flex-wrap:wrap;margin:0 0 18px}.mx-chip{display:inline-flex;align-items:center;gap:10px;padding:7px 11px;background:var(--pn);border:1px solid var(--ln);border-radius:4px;color:var(--ink);cursor:pointer}.mx-chip b{font:12px "IBM Plex Mono",monospace;color:var(--ac)}.mx-chip[aria-pressed=true]{border-color:var(--ac);background:var(--p2);font-weight:600}
.mx-list-head{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:10px 2px;border-bottom:1px solid var(--ln);color:var(--mut);font-size:12px}.mx-list-head strong{color:var(--ink)}
.mx-list{display:block}.mx-list-row{display:grid;grid-template-columns:minmax(0,1fr) 36px 130px;align-items:center;gap:12px;padding:12px 8px;border-bottom:1px solid var(--ln)}.mx-list-row:hover{background:var(--pn)}
.mx-list-link{min-width:0;display:grid;grid-template-columns:150px minmax(180px,1.1fr) minmax(180px,1.3fr) 75px;align-items:center;gap:12px;text-decoration:none;color:inherit}.mx-list-link strong{font-size:14px}.mx-list-link code{font:12px "IBM Plex Mono",monospace;color:var(--mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mx-list-link small{color:var(--mut);font-size:11px}.mx-list-cat{font-size:12px;color:var(--ac)}
.mx-open{font-size:12px;color:var(--ac);text-decoration:none;white-space:nowrap}.mx-open:hover{text-decoration:underline}
.mx-fav{width:34px;height:34px;display:grid;place-items:center;border:1px solid transparent;background:transparent;color:var(--mut);cursor:pointer;border-radius:4px}.mx-fav.on,.mx-fav.on svg{color:var(--ac);fill:var(--ac)}
.mx-ws{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(320px,.9fr);gap:34px;align-items:start}
.mx-input-panel,.mx-output-panel{min-width:0}.mx-panel-heading{padding-bottom:12px;border-bottom:1px solid var(--ln);margin-bottom:16px}.mx-panel-heading h2{font-size:18px;margin:0 0 3px}.mx-panel-heading p{font-size:13px;color:var(--mut);margin:0}
.mx-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:22px;row-gap:12px}.mx-field-group{min-width:0}.mx-field-group h3{font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--ac);margin:4px 0 12px;padding-bottom:6px;border-bottom:1px solid var(--ln)}
.mx-f{display:grid;gap:5px;margin:0 0 14px}.mx-f label{font-size:13px;font-weight:500;color:var(--ink)}.mx-u{font:11.5px "IBM Plex Mono",monospace;color:var(--mut);font-weight:400}
.mx-in{height:42px;padding:0 11px;border:1px solid var(--ln);border-radius:4px;background:var(--p2);color:var(--ink);font-size:15px;width:100%;min-width:0}.mx-in.mono{font-family:"IBM Plex Mono",monospace}
.mx-in[aria-invalid=true]{border-color:var(--er);box-shadow:0 0 0 2px #b3392b33}.mx-err{color:var(--er)}
.mx-output-panel{border-left:1px solid var(--ln);padding-left:28px;min-height:280px}.mx-output-heading{display:flex;justify-content:space-between;align-items:center;padding-bottom:12px;border-bottom:1px solid var(--ln);margin-bottom:18px;font:600 12px "IBM Plex Mono",monospace;letter-spacing:.1em}.mx-output-heading small{font:12px "IBM Plex Sans",sans-serif;color:var(--mut);letter-spacing:0}
.mx-hero{background:var(--dk);color:var(--dkt);border-radius:5px;padding:22px 24px;margin:0 0 20px}.mx-hero .mx-eb{color:#aab9c2}.mx-hero div{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.mx-hero b{font:500 clamp(32px,4vw,48px) "IBM Plex Mono",monospace;word-break:break-all}.mx-hero div span{color:#aab9c2}
.mx-secondary-results h3{font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--mut);margin:0 0 6px}.mx-res{display:block;margin:0 0 20px}.mx-res div{display:flex;justify-content:space-between;gap:12px;padding:10px 2px;border-bottom:1px solid var(--ln)}.mx-res dt{font-size:13px;color:var(--mut)}.mx-res dd{margin:0;text-align:right;font:500 15px "IBM Plex Mono",monospace;overflow-wrap:anywhere}.mx-res dd span{font-size:12px;color:var(--mut)}
.mx-result-empty{padding:28px 0;color:var(--mut)}.mx-result-empty strong{display:block;color:var(--ink);font-size:16px;margin-bottom:5px}.mx-result-empty p{margin:0;font-size:13px}
.mx-report{border-top:1px solid var(--ln);padding-top:13px;margin-top:22px}.mx-report summary{cursor:pointer;font-size:13px;font-weight:600;color:var(--ac)}.mx-report-body{padding-top:12px}.mx-report-body h3{margin:16px 0 6px;font:600 11px "IBM Plex Mono",monospace;letter-spacing:.1em;text-transform:uppercase;color:var(--mut)}.mx-report-body pre{background:var(--pn);border:1px solid var(--ln);padding:10px;font:12.5px "IBM Plex Mono",monospace;white-space:pre-wrap;overflow-x:auto}
.mx-t{width:100%;border-collapse:collapse}.mx-t th,.mx-t td{padding:8px 10px;border-bottom:1px solid var(--ln);text-align:left;font-size:13px;font-weight:400}.mx-t th{color:var(--mut)}.mx-alert{border-left:3px solid var(--er);padding:12px 14px;background:var(--pn)}.mx-alert p{margin:4px 0 0;color:var(--mut)}
.mx-c{background:var(--pn);border:1px solid var(--ln);padding:16px;border-radius:4px}.mx-h2{margin:0 0 10px;font-size:15px}
.mx-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:1px;background:var(--ln);border:1px solid var(--ln);margin-bottom:20px}.mx-stat{background:var(--pn);padding:14px 16px}.mx-stat b{display:block;font:500 28px "IBM Plex Mono",monospace}.mx-stat span{font-size:12px;color:var(--mut)}
.mx-two{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:20px}.mx-stack{display:grid;gap:16px;align-content:start}.mx-sec{margin-top:24px}.mx-big{font:500 40px "IBM Plex Mono",monospace}.mx-big small{font-size:20px;color:var(--mut)}.mx-big.good{color:var(--ok)}.mx-big.bad{color:var(--er)}
.mx-row,.mx-hrow{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;text-align:left;padding:10px 12px;margin:0 0 6px;background:var(--p2);border:1px solid var(--ln);color:var(--ink);cursor:pointer}.mx-row small,.mx-hrow small{display:block;color:var(--mut)}
.mx-dg{display:flex;flex-wrap:wrap;gap:8px}.mx-day{font:600 11px "IBM Plex Mono",monospace;color:var(--mut);margin:14px 0 8px}.mx-bar{display:flex;gap:10px;align-items:center;justify-content:space-between;margin-bottom:12px;color:var(--mut)}
.mx-cvf{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin-bottom:16px}.mx-cvf .mx-f{margin:0}
dialog{width:min(920px,94vw);max-height:88vh;overflow:auto;border:1px solid var(--ln);border-radius:6px;background:var(--pn);color:var(--ink);padding:20px}dialog::backdrop{background:#050a0e99}.mx-dh{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}.mx-dh h2{margin:0;font-size:19px}
@media(max-width:1100px){#mx-top{gap:12px}#mx-nav{order:3;flex:1 1 100%;min-width:0;padding-top:4px;border-top:1px solid var(--ln)}.mx-cmd{margin-left:auto;flex:1 1 260px}.mx-list-link{grid-template-columns:120px minmax(150px,1fr) minmax(120px,1fr) 60px}}
@media(max-width:760px){#mx-top{padding:10px 14px;gap:10px}.mx-brand{font-size:15px}#mx-nav{gap:0}#mx-nav a{padding:8px;font-size:12px}#mx-nav a .mx-i{display:none}.mx-cmd{order:4;flex:1 1 100%;min-width:0}#mx-app #main{padding:20px 14px 60px}.mx-ph h1{font-size:23px}.mx-ws{grid-template-columns:1fr;gap:22px}.mx-output-panel{border-left:0;border-top:1px solid var(--ln);padding:20px 0 0}.mx-fields{grid-template-columns:1fr}.mx-list-row{grid-template-columns:minmax(0,1fr) 34px}.mx-list-link{grid-template-columns:minmax(0,1fr) 64px;gap:4px 10px}.mx-list-link strong{grid-column:1}.mx-list-link code{grid-column:1}.mx-list-link small{grid-column:2;grid-row:1/4}.mx-list-cat{grid-column:1}.mx-open{display:none}.mx-list-head span{display:none}.mx-library-tools>.mx-f{flex-basis:100%}}
@media print{#mx-top,.mx-pa,.mx-note{display:none!important}#mx-app #main{max-width:none;padding:0}.mx-ws{grid-template-columns:1fr}.mx-report{display:block}.mx-report summary{display:none}}

/* Clear, open catalog and calculator layout. */
.mx-catalog-summary{display:flex;align-items:baseline;gap:16px;flex-wrap:wrap;padding:10px 0 18px;border-bottom:1px solid var(--ln);color:var(--mut);font-size:13px}
.mx-catalog-summary strong{font:600 18px "IBM Plex Mono",monospace;color:var(--ink)}
.mx-catalog{display:block}.mx-catalog-group{padding:18px 0 8px;border-bottom:1px solid var(--ln)}
.mx-catalog-heading{display:flex;align-items:baseline;gap:12px;margin:0 0 5px}.mx-catalog-heading h2{font-size:17px;font-weight:650;margin:0}.mx-catalog-heading span{font-size:12px;color:var(--mut)}
.mx-catalog-row{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:9px 4px;border-bottom:1px solid color-mix(in srgb,var(--ln) 65%,transparent);color:var(--ink);text-decoration:none}
.mx-catalog-row:last-child{border-bottom:0}.mx-catalog-row:hover{background:var(--pn)}.mx-catalog-row strong{display:block;font-size:14px;font-weight:550}.mx-catalog-row small{display:block;color:var(--mut);font:11.5px "IBM Plex Mono",monospace;margin-top:2px}.mx-catalog-open{font-size:12px;color:var(--ac);white-space:nowrap}
.mx-workbench{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(300px,.95fr);gap:36px;align-items:start}
.mx-workbench .mx-input-panel,.mx-workbench .mx-output-panel{background:transparent;border:0;box-shadow:none;border-radius:0;padding:0;min-width:0}
.mx-workbench .mx-output-panel{border-left:1px solid var(--ln);padding-left:28px;min-height:260px}
.mx-workbench .mx-panel-heading{padding:0 0 12px;border-bottom:1px solid var(--ln);margin:0 0 16px}
.mx-workbench .mx-panel-heading h2{font-size:17px;margin:0 0 3px}.mx-workbench .mx-panel-heading p{font-size:12.5px;color:var(--mut);margin:0}
.mx-workbench .mx-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 18px}
.mx-workbench .mx-f{margin-bottom:13px}.mx-workbench .mx-in{height:40px}
.mx-workbench .mx-output-heading{display:flex;justify-content:space-between;align-items:center;padding:0 0 12px;border-bottom:1px solid var(--ln);margin:0 0 12px;font:600 11px "IBM Plex Mono",monospace;letter-spacing:.1em}
.mx-workbench .mx-output-heading small{font:12px "IBM Plex Sans",sans-serif;color:var(--mut);letter-spacing:0}
.mx-workbench .mx-hero{background:transparent;color:var(--ink);border:0;border-bottom:1px solid var(--ln);border-radius:0;padding:8px 0 18px;margin:0 0 14px}
.mx-workbench .mx-hero .mx-eb{color:var(--mut)}.mx-workbench .mx-hero b{font:600 clamp(30px,3.5vw,42px) "IBM Plex Mono",monospace;color:var(--ac);word-break:break-word}.mx-workbench .mx-hero div span{color:var(--mut);font-size:13px}
.mx-workbench .mx-secondary-results h3{font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--mut);margin:12px 0 5px}
.mx-workbench .mx-res{margin:0 0 12px}.mx-workbench .mx-res div{padding:8px 2px}.mx-workbench .mx-result-empty{padding:16px 0}
@media(max-width:760px){.mx-workbench{grid-template-columns:1fr;gap:24px}.mx-workbench .mx-output-panel{border-left:0;border-top:1px solid var(--ln);padding:18px 0 0}.mx-workbench .mx-fields{grid-template-columns:1fr}.mx-catalog-row{padding:10px 2px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
`;
function shell(){document.body.classList.add('mx');const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
 const link=([k,l,i])=>`<a href="#/${H[k]}" data-k="${k}">${ic(i)}<span>${E(l)}</span></a>`;
 const all=NAV.flatMap(g=>g[1]);
 const app=document.createElement('div');app.id='mx-app';
 app.innerHTML=`<div id="mx-col"><header id="mx-top"><a class="mx-brand" href="#/home"><span class="mx-mark">SGR</span><span>SGRcalc</span></a><nav id="mx-nav" aria-label="Main navigation">${all.map(link).join('')}</nav><div class="mx-cmd">${ic('srch')}<input id="mx-q" role="combobox" aria-expanded="false" aria-controls="mx-dd" aria-autocomplete="list" autocomplete="off" aria-label="Search calculators or describe a calculation" placeholder="Search calculators or describe a calculation"><div id="mx-dd" role="listbox" hidden></div></div><button id="mx-th" aria-label="Change theme">${ic('th')}</button></header><div id="mx-msg" role="status" aria-live="polite"></div></div>`;
 document.body.prepend(app);$('#mx-col').appendChild(main);main.tabIndex=-1;
 const sk=document.createElement('a');sk.href='#';sk.className='mx-skip';sk.textContent='Skip to content';sk.onclick=e=>{e.preventDefault();main.focus()};document.body.prepend(sk);
 const d=document.createElement('dialog');d.id='mx-dlg';d.setAttribute('aria-labelledby','mx-dt');d.innerHTML='<div class="mx-dh"><h2 id="mx-dt"></h2><button class="mx-b" data-x aria-label="Close">×</button></div><div id="mx-db"></div>';document.body.appendChild(d);
 d.onclick=e=>{if(e.target===d||e.target.closest('[data-x]'))d.close();else if(e.target.closest('[data-ok]')){const f=okFn;d.close();f&&f()}};
 $('#mx-msg').onclick=e=>{if(e.target.closest('[data-nx]'))$('#mx-msg').innerHTML=''};
 const TH=['auto','light','dark'];let th=S.g('mx_th','auto');const ap=()=>{th==='auto'?delete document.documentElement.dataset.theme:document.documentElement.dataset.theme=th;$('#mx-th').title='Theme: '+th};ap();
 $('#mx-th').onclick=()=>{th=TH[(TH.indexOf(th)+1)%3];S.s('mx_th',th);ap()};
}

const catalogStyle=document.createElement('style');
catalogStyle.textContent=`.mx-planned-heading{display:flex;justify-content:space-between;gap:12px;align-items:baseline;margin:20px 0 6px;padding:10px 0;border-bottom:1px solid var(--ln)}.mx-planned-heading strong{font-size:14px}.mx-planned-heading span{font-size:11px;color:var(--mut)}.mx-planned-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 12px;border-bottom:1px solid var(--ln);background:var(--pn)}.mx-planned-row strong{display:block;font-size:13px;font-weight:500}.mx-planned-row small{display:block;color:var(--mut);font-size:11px}.mx-planned-row>b{font:600 9px 'IBM Plex Mono',monospace;letter-spacing:.08em;color:var(--mut);border:1px solid var(--ln);border-radius:5px;padding:4px 7px;white-space:nowrap}.mx-subcategory-strip .mx-chip b{font-size:9px;color:var(--mut)}.mx-featured-tools{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:18px 0}.mx-featured-tool{display:grid;grid-template-columns:48px minmax(0,1fr);grid-template-rows:auto auto;gap:5px 13px;align-items:center;padding:20px;text-align:left;border:1px solid var(--ln);border-radius:15px;background:var(--pn);color:var(--ink)}.mx-featured-tool:hover{border-color:var(--ac);box-shadow:0 9px 24px rgba(15,42,61,.09)}.mx-featured-icon{grid-row:1/3;display:grid;place-items:center;width:46px;height:46px;border-radius:12px;background:color-mix(in srgb,var(--ac) 12%,var(--pn));color:var(--ac);font:600 24px "IBM Plex Mono",monospace}.mx-featured-tool strong{display:block;font-size:16px}.mx-featured-tool small{display:block;margin-top:3px;color:var(--mut);font-size:12px}.mx-featured-tool>b{grid-column:2;color:var(--ac);font-size:12px}.mx-home-count{display:flex;gap:12px;align-items:baseline;flex-wrap:wrap;margin:8px 0;color:var(--mut);font-size:12px}.mx-home-count strong{color:var(--ink);font-size:14px}.mx-subcategory-strip{margin:12px 0;min-height:0}.mx-chip[aria-pressed=true]{background:color-mix(in srgb,var(--ac) 13%,var(--pn));border-color:var(--ac);color:var(--ac)}@media(max-width:650px){.mx-featured-tools{grid-template-columns:1fr}.mx-featured-tool{padding:16px}}
.mx-industry-home-tools,.mx-industry-browser{display:grid;gap:12px;margin:18px 0;padding:16px;border:1px solid var(--ln);border-radius:14px;background:var(--pn)}
.mx-industry-home-tools{grid-template-columns:minmax(0,1fr) auto;align-items:end}
.mx-industry-home-tools>span{font-size:12px;color:var(--mut);padding:10px 2px}
.mx-industry-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px}
.mx-industry-card{display:flex;flex-direction:column;align-items:flex-start;gap:9px;min-width:0;min-height:175px;padding:17px;text-align:left;border:1px solid var(--ln);border-radius:13px;background:var(--pn);color:var(--ink)}
.mx-industry-card:hover{border-color:var(--ac);box-shadow:0 8px 24px rgba(15,42,61,.08)}
.mx-industry-card[hidden]{display:none}
.mx-industry-status{font:600 9px "IBM Plex Mono",monospace;letter-spacing:.1em;color:var(--ac)}
.mx-industry-card strong{font-size:16px;line-height:1.25}
.mx-industry-card small{color:var(--mut);font-size:11px;line-height:1.45}
.mx-industry-open{margin-top:auto;color:var(--ac);font-size:12px;font-weight:600}
.mx-industry-browser{margin:18px 0 12px}
.mx-category-strip{display:flex;flex-wrap:wrap;gap:7px;max-height:260px;overflow:auto;padding:2px}
.mx-category-context{display:grid;grid-template-columns:minmax(0,1fr) minmax(260px,360px);gap:16px;align-items:center;margin:12px 0;padding:16px;border:1px solid var(--ln);border-radius:13px;background:var(--pn)}
.mx-category-context strong{display:block;font-size:16px}
.mx-category-context small{display:block;margin-top:5px;color:var(--mut);font-size:11px;line-height:1.5}
.mx-category-context input:disabled{opacity:.55;cursor:not-allowed}
@media(max-width:900px){.mx-industry-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:640px){.mx-industry-home-tools,.mx-category-context{grid-template-columns:1fr}.mx-industry-grid{grid-template-columns:1fr}.mx-industry-card{min-height:140px}.mx-industry-home-tools>span{padding:0}}
`;
document.head.appendChild(catalogStyle);
shell();cmd();window.addEventListener('hashchange',route);
location.hash?route():(location.hash='#/home');
window.MCAppBooted=true;
Promise.all([fetch('./src/catalog/categories.json'),fetch('./src/catalog/calculator-backlog.json')]).then(async([c,b])=>{if(!c.ok||!b.ok)throw Error('SGRcalc catalogues unavailable');const[data,plan]=await Promise.all([c.json(),b.json()]);if(Array.isArray(data)&&data.length===16&&Array.isArray(plan.calculators)&&plan.calculators.length===2000){window.MCCategories=data;window.MCCalculatorBacklog=plan.calculators;route()}}).catch(err=>console.warn('SGRcalc catalogue data was not loaded:',err.message));
})();