const {chromium}=require('@playwright/test')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage()
p.on('pageerror',e=>console.error(e.message))
await p.goto('file://'+process.cwd()+'/site/index.html')
console.log(await p.evaluate(async()=>{
const w=ethers.Wallet.createRandom(),contract=ethers.Wallet.createRandom().address,h=ethers.id('test')
const abi=new ethers.Interface(ABI),log=abi.encodeEventLog(abi.getEvent('Bonded'),[w.address,1])
const receipt={status:1,hash:h,to:contract,from:w.address,logs:[{address:contract,...log}]}
const ev=crownProof.record(receipt,contract,w.address,h)
const key=solanaWeb3.Keypair.generate(),pub=key.publicKey
const msg=crownProof.statement(96,contract,h,w.address,ev,pub.toString(),'devnet',crypto.randomUUID())
const tx=crownProof.transaction(pub,solanaWeb3.Keypair.generate().publicKey.toString(),msg,await w.signMessage(msg))
tx.sign(key)
const decoded=solanaWeb3.Transaction.from(tx.serialize())
if(!decoded.verifySignatures())throw Error('Invalid Solana transaction')
const ix=decoded.instructions[0]
const fixture={meta:{err:null},transaction:{signatures:['test'],message:{accountKeys:[{signer:true,pubkey:pub}],instructions:[{programId:ix.programId,parsed:new TextDecoder().decode(ix.data)}]}}}
const verify=(m=msg,player=w.address)=>crownProof.verify(fixture,'test',m,pub.toString(),player)
verify()
for(const reject of [()=>verify(msg.replace('Guardian 1','Guardian 2')),()=>crownProof.verify(fixture,'test',msg,contract,w.address),()=>verify(msg.replace('devnet','mainnet-beta')),()=>verify(msg+'!'),()=>verify(msg,contract),()=>crownProof.record({...receipt,status:0},contract,w.address,h),()=>crownProof.record({...receipt,logs:[]},contract,w.address,h)]){
 let failed=false;try{reject()}catch{failed=true}if(!failed)throw Error('Bad proof accepted')
}
return 'PASS simulated bond, two signatures, serialized Memo and 7 rejection cases'
}))
}finally{await b.close()}
})()
