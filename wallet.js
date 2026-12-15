let kubProvider,metaProvider
window.addEventListener('eip6963:announceProvider',e=>{
 if(e.detail?.info?.rdns==="io.metamask")metaProvider=e.detail.provider
 if(e.detail?.info?.rdns==='com.kubwallet')kubProvider=e.detail.provider
})
window.dispatchEvent(new Event('eip6963:requestProvider'))
const getWallet=()=>metaProvider||kubProvider||window.ethereum
