// One signed KUB bond, one Solana Memo. No bridge or asset transfer.
const crownProof=(()=>{
const memoId='MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr'
function record(receipt,contract,player,hash){
 const same=(a,b)=>a?.toLowerCase()===b.toLowerCase()
 if(receipt?.status!==1||!same(receipt.hash,hash)||!same(receipt.to,contract)||!same(receipt.from,player))throw Error('Use a confirmed bond from this KUB account.')
 const abi=new ethers.Interface(ABI)
 for(const l of receipt.logs){
  if(!same(l.address,contract))continue
  const event=abi.parseLog(l)
  if(event?.name==='Bonded'&&same(event.args.player,player))return event.args
 }
 throw Error('No matching bond event.')
}
function statement(chain,contract,hash,player,event,sol,cluster,nonce){
 return ['Mythforge Sun Halo v1','KUB '+chain,contract.toLowerCase(),hash.toLowerCase(),player.toLowerCase(),'Guardian '+event.species,'Nonce '+nonce,'Solana '+cluster,sol].join('\n')
}
function transaction(key,blockhash,message,signature){
 const {Transaction,TransactionInstruction,PublicKey}=solanaWeb3
 return new Transaction({feePayer:key,recentBlockhash:blockhash}).add(new TransactionInstruction({
 programId:new PublicKey(memoId),keys:[],data:new TextEncoder().encode(message+'\n'+signature)}))
}
function verify(tx,id,message,sol,player){
 const body=tx?.transaction,ix=body?.message.instructions.filter(i=>i.programId.toString()===memoId)
 if(!tx?.meta||tx.meta.err!==null||body.signatures[0]!==id||!body.message.accountKeys[0]?.signer||body.message.accountKeys[0].pubkey.toString()!==sol||ix.length!==1||!ix[0].parsed?.startsWith(message+'\n'))throw Error('No matching confirmed memo yet. Check the IDs and try Verify again.')
 const sig=ix[0].parsed.slice(message.length+1)
 if(ethers.verifyMessage(message,sig)!==ethers.getAddress(player))throw Error('KUB signature mismatch.')
}
return {record,statement,transaction,verify}
})()
