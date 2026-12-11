import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const industries=JSON.parse(fs.readFileSync(path.join(here,'industries.json'),'utf8'));
const ids=new Set(),errors=[];
for(const item of industries){
 if(!item.id||ids.has(item.id))errors.push('Missing or duplicate industry id: '+item.id);
 ids.add(item.id);
 if(!item.name||!Array.isArray(item.subcategories)||item.subcategories.length<3)errors.push('Incomplete taxonomy: '+item.id);
 if(new Set(item.subcategories).size!==item.subcategories.length)errors.push('Duplicate subcategory: '+item.id);
}
if(industries.length!==50)errors.push('Expected 50 industries; found '+industries.length);
if(errors.length){console.error(errors.join('\\n'));process.exit(1)}
console.log('Taxonomy valid: '+industries.length+' industries, '+industries.reduce((n,x)=>n+x.subcategories.length,0)+' subcategories.');
