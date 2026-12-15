const {chromium}=require('@playwright/test')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage()
const errs=[]
p.on('pageerror',e=>errs.push(e.message))
await p.goto('file://'+process.cwd()+'/site/index.html')
console.log(await p.evaluate(async()=>{
 const {issuer:a,inspect,mint,ata,build}=sunRelic
 const b=solanaWeb3.Keypair.generate().publicKey,m=await mint()
 const owner=new solanaWeb3.PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA')
 const data=new Uint8Array(82);data[36]=data[45]=1
 let holder=null
 const rpc={getGenesisHash:async()=> '5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d',getMinimumBalanceForRentExemption:async()=>1,getFeeForMessage:async()=>({value:5000}),getBalance:async()=>100000,getLatestBlockhash:async()=>({blockhash:String(m)}),
 getMultipleAccountsInfo:async([m,key])=>{
 if(!holder)return [null,null]
 const d=new Uint8Array(165);d.set(m.toBytes());d.set(holder.toBytes(),32);d[64]=d[108]=1
 return [{owner,data},key.equals(ata(m,holder))?{owner,data:d}:null]
 }}
 const check=v=>{if(!v)throw Error('Relic test failed')}
 check((await build(rpc,a)).tx.instructions.length===5)
 holder=a
 check(await inspect(rpc,a)==='held'&&await inspect(rpc,b)==='absent')
 const {tx}=await build(rpc,a,String(b))
 check(tx.instructions.length===2&&tx.instructions[1].keys[2].pubkey.equals(ata(m,b)))
 holder=b
 check(await inspect(rpc,a)==='absent'&&await inspect(rpc,b)==='held')
 data[0]=1
 await inspect(rpc,b).then(()=>check(false),()=>{})
 return 'PASS simulated issue, transfer destination, A revoked, B held, mint authority rejected'
}))
if(errs.length)throw Error(errs.join())
}finally{await b.close()}
})()
