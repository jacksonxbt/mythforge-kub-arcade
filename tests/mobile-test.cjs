const {chromium}=require('@playwright/test')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:844,height:390}})
p.on('pageerror',e=>console.log('ERROR',e.message))
await p.goto('file://'+process.cwd()+'/site/index.html?quiz')
let tap=async name=>p.getByRole('button',{name,exact:true}).tap({timeout:7500})
await tap('Write my answers')
await tap('Quick fight')
await p.locator('#go').tap({timeout:4000})
await tap('Hit');await tap('Dash');await tap('Ⅱ')
console.log('PAUSED',await p.locator('#go').textContent())
}finally{await b.close()}
})()
