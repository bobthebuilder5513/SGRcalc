/* MechaniCalc unit-aware quantity parser.
   Values are converted to the unit shown by the calculator before calculation.
   This module validates dimensions; it does not infer missing units. */
(function(root){
'use strict';
const D={
 L:[1,0,0,0,0],A:[2,0,0,0,0],V:[3,0,0,0,0],M:[0,1,0,0,0],
 RHO:[-3,1,0,0,0],P:[-1,1,-2,0,0],POWER:[2,1,-3,0,0],ENERGY:[2,1,-2,0,0],
 FORCE:[1,1,-2,0,0],TORQUE:[2,1,-2,0,0],TIME:[0,0,1,0,0],
 ANGULAR:[0,0,-1,0,0],VELOCITY:[1,0,-1,0,0],FLOW:[3,0,-1,0,0],
 MASSFLOW:[0,1,-1,0,0],DENSITYFLOW:[-3,1,0,0,0],VISCOSITY:[-1,1,-1,0,0],
 CURRENT:[0,0,0,1,0],VOLTAGE:[2,1,-3,-1,0],TEMP:[0,0,0,0,1],
 DIMLESS:[0,0,0,0,0],ANGLE:[0,0,0,0,0],AREA_MOMENT:[4,0,0,0,0],MASS_LENGTH:[1,1,0,0,0],MASS_MOI:[2,1,0,0,0],
 STIFFNESS:[0,1,-2,0,0],THERMAL_COND:[1,1,-3,0,-1],
 HEAT_TRANSFER:[0,1,-3,0,-1],SPECIFIC_ENERGY:[2,0,-2,0,0],
 SPECIFIC_HEAT:[2,0,-2,0,-1],EXPANSION:[0,0,0,0,-1]
};
const entries=[];
function add(names,dim,scale=1,offset=0){for(const name of names.split('|'))entries.push([name,{dim:D[dim],scale,offset}])}
add('m|metre|meter', 'L'); add('mm|millimetre|millimeter','L',.001); add('cm','L',.01); add('km','L',1000); add('in|inch|inches','L',.0254); add('ft|foot|feet','L',.3048); add('yd','L',.9144);
add('m²|m2','A'); add('cm²|cm2','A',1e-4); add('mm²|mm2','A',1e-6); add('ft²|ft2','A',.09290304); add('in²|in2','A',.00064516);
add('m³|m3','V'); add('L|litre|liter','V',.001); add('mL','V',1e-6); add('ft³|ft3','V',.028316846592); add('US gal','V',.003785411784);
add('kg','M'); add('g','M',.001); add('t|tonne|tonnes','M',1000); add('lb|lbs','M',.45359237);
add('kg/m³|kg/m3','RHO'); add('g/cm³|g/cm3','RHO',1000); add('t/m³|t/m3','RHO',1000); add('lb/ft³|lb/ft3','RHO',16.01846337);
add('Pa','P'); add('kPa','P',1000); add('MPa','P',1e6); add('GPa','P',1e9); add('bar','P',1e5); add('psi','P',6894.757293); add('atm','P',101325);
add('W','POWER'); add('kW','POWER',1000); add('MW','POWER',1e6); add('hp','POWER',745.6998716); add('kVA','POWER',1000); add('VA','POWER');
add('J','ENERGY'); add('kJ','ENERGY',1000); add('MJ','ENERGY',1e6); add('kWh','ENERGY',3.6e6); add('kcal','ENERGY',4184); add('BTU','ENERGY',1055.05585);
add('N','FORCE'); add('kN','FORCE',1000); add('N·m|Nm','TORQUE'); add('N·mm','TORQUE',.001); add('kgf·m|kgf m','TORQUE',9.80665); add('lbf·ft|lb-ft','TORQUE',1.3558179483);
add('s|sec|second|seconds','TIME'); add('min|minute|minutes','TIME',60); add('h|hr|hour|hours','TIME',3600); add('day|days','TIME',86400);
add('rpm','ANGULAR',2*Math.PI/60); add('rad/s','ANGULAR'); add('Hz','ANGULAR',2*Math.PI);
add('m/s','VELOCITY'); add('km/h','VELOCITY',1/3.6); add('ft/s','VELOCITY',.3048); add('mph','VELOCITY',.44704); add('ft/min','VELOCITY',.00508);
add('m³/s|m3/s','FLOW'); add('m³/h|m3/h','FLOW',1/3600); add('m³/min|m3/min','FLOW',1/60); add('L/s','FLOW',.001); add('L/min','FLOW',1/60000); add('CFM','FLOW',.000471947443); add('US gpm','FLOW',.0000630901964);
add('kg/s','MASSFLOW'); add('kg/h','MASSFLOW',1/3600); add('t/h','MASSFLOW',1000/3600);
add('Pa·s','VISCOSITY'); add('mPa·s','VISCOSITY',.001); add('cP','VISCOSITY',.001);
add('A|amp|amps','CURRENT'); add('mA','CURRENT',.001); add('V','VOLTAGE'); add('kV','VOLTAGE',1000);
add('K','TEMP'); add('°C|degC','TEMP',1,273.15); add('°F|degF','TEMP',5/9,255.3722222222222);
add('%|percent|% of critical','DIMLESS',.01); add('°|deg|degree|degrees','ANGLE',Math.PI/180);
add('m⁴|m4','AREA_MOMENT');
add('N/m','STIFFNESS');
add('W/m²·K|W/m2K','HEAT_TRANSFER'); add('W/m·K|W/mK','THERMAL_COND');
add('kJ/kg water','SPECIFIC_ENERGY',1000); add('kWh/t','SPECIFIC_ENERGY',3600);
add('kJ/kg·K','SPECIFIC_HEAT',1000); add('µm/m·K','EXPANSION',1e-6);
add('kg·mm','MASS_LENGTH',.001); add('kg·m²','MASS_MOI');
add('µm|um','L',1e-6); add('mm/s','VELOCITY',.001);
add('N/mm','STIFFNESS',1000); add('N/mm²|N/mm2','P',1e6);
add('kg·m','MASS_LENGTH'); add('kg/t','DIMLESS',.001);
add('kJ/h','POWER',1000/3600); add('kWh/day','POWER',3.6e6/86400);
add('MT/month','MASSFLOW',1e6/(30*86400)); add('bucket/min','TIME',1/60);
add('kJ/m³ inlet|kJ/m3 inlet','SPECIFIC_ENERGY',1000); add('1','DIMLESS');

const normalize=s=>String(s).trim().replace(/μ/g,'µ').replace(/\\s+/g,' ');
const fold=s=>normalize(s).toLowerCase();
const map=new Map(entries.map(([name,meta])=>[normalize(name),meta]));
const folded=new Map();
for(const [name,meta] of entries){const key=fold(name),list=folded.get(key)||[];list.push(meta);folded.set(key,list)}
const aliases=[...map.keys()].sort((a,b)=>b.length-a.length);
function resolveUnit(name){
 const exact=map.get(normalize(name));if(exact)return exact;
 const matches=folded.get(fold(name))||[];
 return matches.length===1?matches[0]:null;
}
function sameDim(a,b){return a.length===b.length&&a.every((v,i)=>v===b[i])}
function parseInput(raw,expectedUnit,evaluate){
 const text=String(raw).trim();
 for(const alias of aliases){
  if(text.length<=alias.length)continue;
  const tail=text.slice(-alias.length);
  if(normalize(tail)!==alias && fold(tail)!==fold(alias))continue;
  const cut=text.length-alias.length;
  if(cut===0||/[A-Za-zµ°²³_]/.test(text[cut-1]||''))continue;
  const expression=text.slice(0,cut).trim();
  if(!expression)continue;
  const entered=resolveUnit(tail),expected=resolveUnit(expectedUnit||'');
  if(!expectedUnit)throw new Error('This field is unitless; remove the unit suffix.');
  if(!expected)throw new Error('Unit-aware entry is not yet configured for '+expectedUnit+'. Enter the number in '+expectedUnit+'.');
  if(!entered)throw new Error('Unrecognized unit: '+tail);
  if(!sameDim(entered.dim,expected.dim))throw new Error('Incompatible unit: '+tail+' cannot be used for a field measured in '+expectedUnit+'.');
  const value=evaluate(expression),base=value*entered.scale+entered.offset;
  const converted=(base-expected.offset)/expected.scale;
  if(!Number.isFinite(converted))throw new Error('Converted input is not a finite number.');
  return {value:converted,enteredUnit:tail,enteredValue:value,converted:true};
 }
 const unknown=text.match(/^(.+?)\s+([A-Za-zµ°][A-Za-z0-9µ°²³·/]*?)$/);
 if(unknown){try{evaluate(unknown[1]);throw new Error('Unrecognized unit: '+unknown[2])}catch(e){if(String(e.message).startsWith('Unrecognized unit:'))throw e}}
 return {value:evaluate(text),enteredUnit:null,enteredValue:null,converted:false};
}
const api={parseInput,unitCount:map.size,hasUnit:u=>!!resolveUnit(u),unitInfo:u=>{const x=resolveUnit(u);return x?{dim:x.dim.slice(),scale:x.scale,offset:x.offset}:null},sameDimension:(a,b)=>{const x=resolveUnit(a),y=resolveUnit(b);return !!x&&!!y&&sameDim(x.dim,y.dim)},convert:(v,a,b)=>{const x=resolveUnit(a),y=resolveUnit(b);if(!x||!y)throw Error('Unknown unit in conversion');if(!sameDim(x.dim,y.dim))throw Error('Incompatible units');return(v*x.scale+x.offset-y.offset)/y.scale}};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
root.MCUnits=api;
})(typeof globalThis!=='undefined'?globalThis:this);
