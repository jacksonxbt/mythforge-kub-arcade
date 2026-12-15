const solWallets=new Set()
function registerSol(...list){
 for(const w of list)if(w.chains?.some(c=>c.startsWith('solana:')))solWallets.add(w)
 window.dispatchEvent(new Event('wallet-list-update'))
 return ()=>list.forEach(w=>solWallets.delete(w))
}
window.addEventListener('wallet-standard:register-wallet',e=>e.detail({register:registerSol}))
window.dispatchEvent(new CustomEvent('wallet-standard:app-ready',{detail:{register:registerSol}}))
async function connectSolWallet(name,net,changed){
 const chain=net==='devnet'?'solana:devnet':'solana:mainnet'
 const found=[...solWallets].filter(w=>w.name===name&&w.chains.includes(chain))
 if(found.length!==1)throw Error('Check '+name+' in Chrome.')
 const w=found[0],features=w.features
 const {accounts}=await features['standard:connect'].connect()
 const choices=accounts.filter(a=>a.chains.includes(chain))
 if(choices.length!==1)throw Error('Connect only one Solana account in '+name+'.')
 const account=choices[0],key=new solanaWeb3.PublicKey(account.publicKey)
 if(account.address!==key.toString())throw Error('Address mismatch.')
 const api={get publicKey(){return w.accounts.some(a=>a.address===account.address)?key:null},
 async signAndSendTransaction(tx){
 if(!api.publicKey||!tx.feePayer.equals(key))throw Error('Wallet changed.')
 const [r]=await features['solana:signAndSendTransaction'].signAndSendTransaction({account,chain,transaction:tx.serialize({requireAllSignatures:false,verifySignatures:false})})
 if(r.signature.length!==64)throw Error('Invalid signature length.')
 const alphabet='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
 let x=0n,s=''
 for(const n of r.signature)x=x*256n+BigInt(n)
 while(x){s=alphabet[Number(x%58n)]+s;x/=58n}
 for(const n of r.signature){if(n)break;s='1'+s}
 return {signature:s}
 }}
 features['standard:events']?.on('change',e=>{if(e.accounts&&!api.publicKey)changed()})
 return api
}
