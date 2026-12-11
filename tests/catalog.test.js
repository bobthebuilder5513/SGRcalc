import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const industries=JSON.parse(fs.readFileSync(path.join(root,'src/catalog/industries.json'),'utf8'));
const schema=JSON.parse(fs.readFileSync(path.join(root,'src/catalog/registry.schema.json'),'utf8'));
test('catalogue contains the 50 requested industries',()=>assert.equal(industries.length,50));
test('industry identifiers are unique and URL-safe',()=>{
 const ids=industries.map(x=>x.id);assert.equal(new Set(ids).size,ids.length);
 for(const id of ids)assert.match(id,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
});
test('every industry has at least five distinct subcategories',()=>{
 for(const item of industries){assert.ok(item.name);assert.ok(item.subcategories.length>=5);assert.equal(new Set(item.subcategories).size,item.subcategories.length)}
});
test('registry lifecycle distinguishes planned, tested, verified and published',()=>{
 assert.deepEqual(schema.properties.status.enum,['planned','in-development','implemented','tested','verified','published']);
});
test('registry requires formula, tests, source records and limitations',()=>{
 for(const key of ['tests','sources','limitations','formula','inputs','outputs'])assert.ok(schema.required.includes(key));
});
