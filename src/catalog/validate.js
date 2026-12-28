import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url));
const categories=JSON.parse(fs.readFileSync(path.join(here,'categories.json'),'utf8'));
const backlog=JSON.parse(fs.readFileSync(path.join(here,'calculator-backlog.json'),'utf8'));
const errors=[];
const categoryIds=new Set();
const categoryNames=new Set();
const subcategoryKeys=new Set();

for(const category of categories){
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(category.id||''))errors.push('Invalid category id: '+category.id);
  if(categoryIds.has(category.id))errors.push('Duplicate category id: '+category.id);
  categoryIds.add(category.id);
  if(!category.name||categoryNames.has(category.name))errors.push('Missing or duplicate category name: '+category.name);
  categoryNames.add(category.name);
  if(!Array.isArray(category.subcategories)||category.subcategories.length===0)errors.push('Category has no subcategories: '+category.id);
  if(new Set(category.subcategories).size!==category.subcategories.length)errors.push('Duplicate subcategory within '+category.id);
  for(const sub of category.subcategories){
    if(typeof sub!=='string'||!sub.trim())errors.push('Invalid subcategory under '+category.id);
    const key=category.id+'::'+String(sub).toLowerCase();
    if(subcategoryKeys.has(key))errors.push('Duplicate parent/subcategory: '+key);
    subcategoryKeys.add(key);
  }
}
const subcategoryCount=subcategoryKeys.size;
if(categories.length!==16)errors.push('Expected 16 main categories; found '+categories.length);
if(subcategoryCount!==133)errors.push('Expected 133 subcategories; found '+subcategoryCount);
const finance=categories.find(x=>x.id==='finance');
for(const sub of ['GST & Indirect Tax','Loans & EMI','Economics','Accounting & Bookkeeping'])if(!finance?.subcategories.includes(sub))errors.push('Finance must contain '+sub);

if(backlog.target!==2000)errors.push('Backlog target must be 2,000; found '+backlog.target);
if(!Array.isArray(backlog.calculators)||backlog.calculators.length!==2000)errors.push('Expected 2,000 backlog entries; found '+(backlog.calculators?.length??'none'));
const calcIds=new Set();
const coverage=new Map();
const categoryCoverage=new Map();
for(const c of backlog.calculators||[]){
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(c.id||''))errors.push('Invalid calculator id: '+c.id);
  if(calcIds.has(c.id))errors.push('Duplicate calculator id: '+c.id);
  calcIds.add(c.id);
  if(!c.name||c.name.trim().length<3)errors.push('Missing or invalid calculator name: '+c.id);
  const cat=categories.find(x=>x.id===c.categoryId);
  if(!cat||!cat.subcategories.includes(c.subcategory))errors.push('Invalid parent/subcategory mapping: '+c.id);
  const key=c.categoryId+'::'+c.subcategory;
  coverage.set(key,(coverage.get(key)||0)+1);
  categoryCoverage.set(c.categoryId,(categoryCoverage.get(c.categoryId)||0)+1);
  if(c.status!=='planned'||c.implemented!==false||c.formula!==null)errors.push('Planned entry must not masquerade as implemented: '+c.id);
}
if(coverage.size!==subcategoryCount)errors.push('Every taxonomy subcategory must have planned coverage.');
const minEntries=Math.min(...coverage.values());
const maxEntries=Math.max(...coverage.values());
if(minEntries!==15)errors.push('Expected a minimum of 15 planned entries per subcategory; found '+minEntries);
if(maxEntries!==16)errors.push('Expected a maximum of 16 planned entries per subcategory; found '+maxEntries);
const declared=backlog.coverage||{};
if(declared.mainCategories!==categories.length)errors.push('Coverage metadata mainCategories does not match taxonomy.');
if(declared.subcategories!==subcategoryCount)errors.push('Coverage metadata subcategories does not match taxonomy.');
if(declared.minEntriesPerSubcategory!==minEntries)errors.push('Coverage metadata minimum does not match actual coverage.');
if(declared.maxEntriesPerSubcategory!==maxEntries)errors.push('Coverage metadata maximum does not match actual coverage.');
for(const category of categories){
  const actual=categoryCoverage.get(category.id)||0;
  const recorded=declared.byCategory?.[category.id];
  if(recorded!==actual)errors.push('Category coverage metadata mismatch for '+category.id+': expected '+actual+', found '+recorded);
}
if(Object.keys(declared.byCategory||{}).length!==categories.length)errors.push('Coverage metadata must report every parent category exactly once.');
if(errors.length){console.error(errors.join('\n'));process.exit(1);}
console.log('SGRcalc catalogue valid: '+categories.length+' main categories, '+subcategoryCount+' subcategories, '+backlog.calculators.length+' unique planned entries, '+minEntries+'–'+maxEntries+' per subcategory, with parent-category totals reconciled.');
