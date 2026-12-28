import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const categories=JSON.parse(fs.readFileSync(path.join(root,'src/catalog/categories.json'),'utf8'));
const backlog=JSON.parse(fs.readFileSync(path.join(root,'src/catalog/calculator-backlog.json'),'utf8'));
const schema=JSON.parse(fs.readFileSync(path.join(root,'src/catalog/registry.schema.json'),'utf8'));
test('SGRcalc has the new 16-category parent taxonomy',()=>assert.equal(categories.length,16));
test('category and subcategory identifiers are unique',()=>{
 const ids=categories.map(x=>x.id);assert.equal(new Set(ids).size,ids.length);
 for(const id of ids)assert.match(id,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
 for(const c of categories)assert.equal(new Set(c.subcategories).size,c.subcategories.length);
});
test('Finance groups GST, loans, economics and accounting beneath one parent',()=>{
 const finance=categories.find(x=>x.id==='finance');
 for(const sub of ['GST & Indirect Tax','Loans & EMI','Economics','Accounting & Bookkeeping'])assert.ok(finance.subcategories.includes(sub));
});
test('the calculator roadmap contains exactly 2,000 unique planned entries',()=>{
 assert.equal(backlog.calculators.length,2000);
 const ids=backlog.calculators.map(x=>x.id);assert.equal(new Set(ids).size,2000);
 for(const c of backlog.calculators){assert.equal(c.status,'planned');assert.equal(c.implemented,false);assert.equal(c.formula,null)}
});
test('every planned calculator belongs to a valid parent and child category',()=>{
 for(const c of backlog.calculators){const parent=categories.find(x=>x.id===c.categoryId);assert.ok(parent,'missing parent '+c.id);assert.ok(parent.subcategories.includes(c.subcategory),'missing child '+c.id)}
});
test('the 16-parent taxonomy contains exactly 133 subcategories',()=>{
 assert.equal(categories.reduce((n,c)=>n+c.subcategories.length,0),133);
 assert.equal(backlog.coverage.mainCategories,16);
 assert.equal(backlog.coverage.subcategories,133);
});
test('all 133 subcategories have exactly 15 or 16 planned entries',()=>{
 const coverage=new Map();
 const categoryCoverage=new Map();
 for(const c of backlog.calculators){
  const key=c.categoryId+'::'+c.subcategory;
  coverage.set(key,(coverage.get(key)||0)+1);
  categoryCoverage.set(c.categoryId,(categoryCoverage.get(c.categoryId)||0)+1);
 }
 assert.equal(coverage.size,133);
 assert.equal(Math.min(...coverage.values()),15);
 assert.equal(Math.max(...coverage.values()),16);
 assert.equal(backlog.coverage.minEntriesPerSubcategory,15);
 assert.equal(backlog.coverage.maxEntriesPerSubcategory,16);
 assert.deepEqual(backlog.coverage.byCategory,Object.fromEntries([...categoryCoverage.entries()].sort(([a],[b])=>a.localeCompare(b))));
});
test('registry entries use parent category and subcategory fields',()=>{
 assert.ok(schema.required.includes('categoryId'));
 assert.ok(schema.required.includes('subcategory'));
 assert.ok(!schema.required.includes('industryId'));
});
test('registry lifecycle and verification fields remain explicit',()=>{
 assert.deepEqual(schema.properties.status.enum,['planned','in-development','implemented','tested','verified','published']);
 for(const key of ['tests','sources','limitations','formula','inputs','outputs'])assert.ok(schema.required.includes(key));
});

test('every live calculator category is explicitly mapped to a valid parent and subcategory',()=>{
 const app=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const shell=fs.readFileSync(path.join(root,'redesign.js'),'utf8');
 const block=shell.match(/const LEGACY_CATEGORY_MAP=Object\.freeze\(\{([\s\S]*?)\n\}\);/);
 assert.ok(block,'category map must exist');
 const map=new Map();
 for(const m of block[1].matchAll(/^\s*(?:'([^']+)'|([A-Za-z][A-Za-z0-9_$]*)):\['([^']+)','([^']+)'\],?\s*$/gm))map.set(m[1]||m[2],[m[3],m[4]]);
 const labels=[...app.matchAll(/\bcat:'([^']+)'/g)].map(m=>m[1]);
 const legacy=[...app.matchAll(/addM\(\s*['"][^'"]+['"]\s*,\s*['"]([^'"]+)['"]/g)].map(m=>m[1]);
 const all=[...new Set([...labels,...legacy])];
 for(const label of all){const target=map.get(label);assert.ok(target,'unmapped calculator category: '+label);const parent=categories.find(c=>c.id===target[0]);assert.ok(parent,'invalid parent for '+label);assert.ok(parent.subcategories.includes(target[1]),'invalid subcategory for '+label);}
 assert.ok(!/LEGACY_CATEGORY_MAP\[m\.cat\]\s*\|\|/.test(shell),'unknown categories must not silently fall back to Mechanical Engineering');
});
test('Electrical three-phase current is classified under Electrical Machines',()=>{
 const app=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const current=app.match(/\{id:'current',cat:'([^']+)'/);
 assert.ok(current);assert.equal(current[1],'Electrical Machines');
 const electrical=categories.find(c=>c.id==='electrical-electronics');
 assert.ok(electrical.subcategories.includes('Electrical Machines'));
});
test('percentage change calculator supports forward and reverse input modes',()=>{
 const app=fs.readFileSync(path.join(root,'index.html'),'utf8');
 assert.match(app,/from-original/);assert.match(app,/from-new/);assert.match(app,/from-difference/);
 assert.match(app,/Absolute difference/);
});
