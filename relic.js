// Classic SPL Token. One deterministic mint, one indivisible unit, no admin keys.
window.sunRelic=(()=>{
 const {PublicKey:PK,Transaction,TransactionInstruction, SystemProgram}=solanaWeb3
 const issuer=new PK('AkqBxfSmQCnjBrVwug6EAXbrZ5L8trHYciUHKMA4aht6')
 const token=new PK('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA')
 const associated=new PK('ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL')
 const seed='Mythforge-Sun-Halo-001'
 const mint=()=>PK.createWithSeed(issuer,seed,token)
 const ata=(m,k)=>PK.findProgramAddressSync([k.toBytes(),token.toBytes(),m.toBytes()],associated)[0]
 const key=(pubkey,isWritable=false,isSigner=false)=>({pubkey,isWritable,isSigner})
 const ix=(keys,data,programId=token)=>new TransactionInstruction({keys,data:Uint8Array.from(data),programId})
 async function inspect(rpc,k){
  const m=await mint()
  const [a,b]=await rpc.getMultipleAccountsInfo([m,ata(m,k)],'confirmed')
  if(!a)return 'unissued'
  const unit=(d,i)=>d[i]===1&&d.slice(i+1,i+8).every(v=>v===0)
  if(!a.owner.equals(token)||a.data.length!==82||a.data[45]!==1||a.data[44]||!unit(a.data,36)||[0,46].some(i=>a.data.slice(i,i+4).some(Boolean)))throw Error('Invalid relic mint.')
  return b&&b.owner.equals(token)&&b.data.length===165&&b.data[108]===1&&new PK(b.data.slice(0,32)).equals(m)&&new PK(b.data.slice(32,64)).equals(k)&&unit(b.data,64)?'held':'absent'
 }
 async function build(rpc,k,dest=null){
  if(await rpc.getGenesisHash()!=='5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d')throw Error('Wrong network.')
  const m=await mint(),recipient=dest?new PK(dest):k
  if(!PK.isOnCurve(recipient.toBytes())||dest&&recipient.equals(k))throw Error('Use a different Solana wallet.')
  const state=await inspect(rpc,k)
  if(dest?state!=='held':!k.equals(issuer)||state!=='unissued')throw Error('Check the current holder.')
  const tx=new Transaction({feePayer:k,recentBlockhash:(await rpc.getLatestBlockhash()).blockhash})
  const target=ata(m,recipient)
  let rent=await rpc.getMinimumBalanceForRentExemption(165)
  if(!dest){
   const lamports=await rpc.getMinimumBalanceForRentExemption(82)
   rent+=lamports
   tx.add(SystemProgram.createAccountWithSeed({fromPubkey:k,basePubkey:k,seed,newAccountPubkey:m,lamports,space:82,programId:token}),
    ix([key(m,true)],[20,0,...k.toBytes(),0]))
  }
  tx.add(ix([key(k,true,true),key(target,true),key(recipient),key(m),key(SystemProgram.programId),key(token)],[1],associated))
  const one=[1,0,0,0,0,0,0,0]
  if(dest)tx.add(ix([key(ata(m,k),true),key(m),key(target,true),key(k,false,true)],[12,...one,0]))
  else tx.add(ix([key(m,true),key(target,true),key(k,false,true)],[7,...one]),ix([key(m,true),key(k,false,true)],[6,0,0]))
  const fee=(await rpc.getFeeForMessage(tx.compileMessage())).value
  if(fee===null||await rpc.getBalance(k)<rent+fee)throw Error('Check SOL balance for rent and fee.')
  return {tx,rent,fee,recipient}
 }
 return {issuer,mint,ata,inspect,build}
})()
