/* Reusable multi-calculation engineering workspaces with explicit data links. */
(function(root){
'use strict';
const presets={
 'Drive train':[
  {id:'torque',title:'Motor torque',values:{P:75,N:1450}},
  {id:'gear',title:'Gearbox output',values:{Ni:1450,No:20,eta:96},links:{Ti:{step:0,output:'Torque'}}},
  {id:'shaft-torsion',title:'Output shaft torsion',values:{Do:80,Di:0},links:{T:{step:1,output:'Output torque'}}}
 ],
 'Air system':[
  {id:'duct',title:'Duct flow',values:{D:500,v:18,T:20,p:101.325}},
  {id:'dp',title:'Duct pressure loss',values:{D:500,L:30,e:.15,K:4,T:20,p:101.325},links:{Q:{step:0,output:'Actual flow'}}},
  {id:'fan',title:'Fan power',values:{eta:65},links:{Q:{step:0,output:'Actual flow'},dp:{step:1,output:'Total pressure drop'}}}
 ],
 'Pump and pipe':[
  {id:'pump',title:'Pump duty',values:{Q:36,H:50,rho:1000,eta:70,sf:1.15}},
  {id:'pipe-loss',title:'Pipe loss',values:{D:100,L:100,rho:1000,mu:1,eps:.045,K:4},links:{Q:{step:0,input:'Q'}}},
  {id:'npsha',title:'Available suction NPSH',values:{ps:101.325,pv:2.3,rho:1000,z:2,hL:1}}
 ]
};
function start(name){return (presets[name]||[]).map(function(s){return JSON.parse(JSON.stringify(s))})}
function run(steps,registry,engine){const results=[];for(let index=0;index<steps.length;index++){const step=steps[index],module=registry.find(function(m){return m.id===step.id});if(!module)throw new Error('Step '+(index+1)+': calculation not found');const values=Object.assign({},step.values||{});for(const key of Object.keys(step.links||{})){const link=step.links[key],prior=results[link.step];if(!prior)throw new Error('Step '+(index+1)+': linked step is not available');const out=link.input?null:prior.out.find(function(o){return o[0]===link.output});const source=link.input?prior.values[link.input]:out&&out[1],sourceUnit=link.input?(registry.find(function(m){return m.id===steps[link.step].id}).in.find(function(f){return f.k===link.input})||{}).u:out&&out[2];if(source==null)throw new Error('Step '+(index+1)+': linked source is missing');const field=module.in.find(function(f){return f.k===key});if(!field)throw new Error('Step '+(index+1)+': linked input '+key+' is missing');if(field.u&&sourceUnit&&root.MCUnits.hasUnit(field.u)&&root.MCUnits.hasUnit(sourceUnit)){if(!root.MCUnits.sameDimension(field.u,sourceUnit))throw new Error('Step '+(index+1)+': cannot link '+sourceUnit+' to '+field.u);values[key]=root.MCUnits.convert(source,sourceUnit,field.u)}else values[key]=source}for(const f of module.in)if(values[f.k]==null&&!f.opts&&f.d!=null)values[f.k]=f.d;const result=engine.execute(module,values);results.push({id:step.id,title:step.title||module.name,values:values,result:result,out:result.out})}return results}
root.MCStudio={presets:Object.keys(presets),start:start,run:run};if(typeof module!=='undefined'&&module.exports)module.exports=root.MCStudio;
})(typeof globalThis!=='undefined'?globalThis:this);
