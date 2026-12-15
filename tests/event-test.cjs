const {chromium}=require('@playwright/test'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage()
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
const html=fs.readFileSync('site/index.html','utf8').replace('async function readBond(){','window.testMatch=match;async function readBond(){return {account:"0x0000000000000000000000000000000000000001",id:1,seed:1,day:1};')
await p.route('**/index.html*',r=>r.fulfill({contentType:'text/html',body:html}))
await p.goto('file://'+process.cwd()+'/site/index.html?mainnet')
const btn=n=>p.getByRole('button',{name:n,exact:true}).click({timeout:15000})
await btn('Load KUB guardian')
await btn('Survival Challenge')
await btn('Free practice · 30s')
console.log(await p.locator('#rules').textContent())
const data=await p.evaluate(()=>{
 const sim=(duration,heal)=>{
 const g=testMatch(()=>.3,'boss',duration)
 const phases=new Set();let crossing=false
 for(let i=0;i<4000&&!g.result;i++){if(heal)g.a.hp=200;g.step(1/60,0,0,false);phases.add(g.phase());if(g.zones.filter(z=>z.kind==='arrows').length===2)crossing=true}
 return [g.result,crossing,phases.size]}
 return [sim(30,true),sim(45,true),sim(45,false),sim(60,true)]
})
console.log(data,errors);assert.deepEqual(data,[['Victory',true,2],['Victory',true,3],['Defeat',true,3],['Defeat',false,1]]);assert.equal(errors.length,0)
}finally{await b.close()}
})()
