import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const categories=JSON.parse(fs.readFileSync(path.join(here,'categories.json'),'utf8'));
const backlog=JSON.parse(fs.readFileSync(path.join(here,'calculator-backlog.json'),'utf8'));
const ids=new Set(),subIds=new Set(),errors=[];
for(const category of categories){
 if(!category.id||ids.has(category.id))errors.push('Missing or duplicate category id: '+category.id);
 ids.add(category.id);
 if(!category.name||!Array.isArray(category.subcategories)||category.subcategories.length<5)errors.push('Incomplete category: '+category.id);
 if(new Set(category.subcategories).size!==category.subcategories.length)errors.push('Duplicate subcategory: '+category.id);
 for(const sub of category.subcategories){const key=category.id+'::'+sub.toLowerCase();if(subIds.has(key))errors.push('Duplicate category/subcategory: '+key);subIds.add(key)}
}
if(categories.length!==16)errors.push('Expected 16 main categories; found '+categories.length);
const finance=categories.find(x=>x.id==='finance');
for(const sub of ['GST & Indirect Tax','Loans & EMI','Economics','Accounting & Bookkeeping'])if(!finance?.subcategories.includes(sub))errors.push('Finance must contain '+sub);
if(backlog.calculators.length!==2000)errors.push('Expected 2,000 backlog entries; found '+backlog.calculators.length);
const calcIds=new Set(),coverage=new Map();
for(const c of backlog.calculators){
 if(!c.id||calcIds.has(c.id))errors.push('Missing or duplicate calculator id: '+c.id);
 calcIds.add(c.id);
 const cat=categories.find(x=>x.id===c.categoryId);
 if(!cat||!cat.subcategories.includes(c.subcategory))errors.push('Invalid parent/child mapping: '+c.id);
 const key=c.categoryId+'::'+c.subcategory;coverage.set(key,(coverage.get(key)||0)+1);
 if(c.status!=='planned'||c.implemented!==false||c.formula!==null)errors.push('Planned entries must not masquerade as implemented: '+c.id);
}
if(coverage.size!==subIds.size)errors.push('Every subcategory must have planned calculator coverage.');
for(const [key,count] of coverage)if(count<15)errors.push('Insufficient planned coverage for '+key+': '+count);
if(errors.length){console.error(errors.join('\n'));process.exit(1)}
console.log('SGRcalc taxonomy valid: '+categories.length+' main categories, '+subIds.size+' subcategories, '+backlog.calculators.length+' planned calculators ('+Math.min(...coverage.values())+'–'+Math.max(...coverage.values())+' per subcategory).');
