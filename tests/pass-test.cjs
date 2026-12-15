const fs=require('fs'),solc=require('solc'),ganache=require('ganache'),e=require('ethers'),assert=require('node:assert/strict')
const input={language:'Solidity',sources:{'EventPass.sol':{content:fs.readFileSync('EventPass.sol','utf8')}},settings:{evmVersion:'istanbul',optimizer:{enabled:true,runs:200},outputSelection:{'*':{'*':['abi','evm.bytecode.object','evm.deployedBytecode.object']}}}}
function compile(i){const out=JSON.parse(solc.compile(JSON.stringify(i)));if(!out.contracts)throw Error(out.errors.map(x=>x.formattedMessage).join());return out.contracts}
const {abi,evm}=compile(input)['EventPass.sol'].EventPass
const build={abi,input,compiler:solc.version(),bytecode:'0x'+evm.bytecode.object,hash:e.keccak256('0x'+evm.deployedBytecode.object)}
fs.writeFileSync('pass-build.json',JSON.stringify(build))
const mock=compile({...input,sources:{'Mock.sol':{content:`pragma solidity ^0.8.20;
contract Mock {
mapping(address=>uint) public balanceOf;
mapping(address=>uint) public allowance;
mapping(address=>uint8) public guardian;
function decimals() public pure returns(uint){return 6;}
function init() external {guardian[msg.sender]=1;balanceOf[msg.sender]=50000;}
function approve(address a,uint v) external {allowance[a]=v;}
function transferFrom(address a,address b,uint v) external {allowance[msg.sender]-=v;balanceOf[a]-=v;if(allowance[msg.sender]==0)balanceOf[b]+=v;}
}`}}})['Mock.sol'].Mock
;(async()=>{
const local=ganache.provider({chain:{chainId:96,hardfork:'istanbul'},logging:{quiet:true}})
try{
const p=new e.BrowserProvider(local);p.pollingInterval=60
const a=await p.getSigner(),b=await p.getSigner(1)
async function at(addr){await p.send('evm_setAccountCode',[addr,'0x'+mock.evm.deployedBytecode.object]);return new e.Contract(addr,mock.abi,a)}
const g=await at('0x74858d35fF2E437C91862bFCbDF8f06CE6E5823F'),t=await at('0x21CdC3706B8C7B1836Df0E533Dd884069521350B')
const fac=new e.ContractFactory(abi,build.bytecode,a)
await assert.rejects(fac.deploy(a.address))
const c=await fac.deploy(b.address);await c.waitForDeployment()
await assert.rejects(c.buy.staticCall(),/Bond first/)
await(await g.init()).wait();await(await t.init()).wait()
await assert.rejects(c.buy.staticCall())
await(await t.approve(c.target,10001)).wait()
await assert.rejects(c.buy.staticCall(),/Payment failed/)
assert.equal(await c.owned(a.address),false)
await(await t.approve(c.target,10000)).wait()
await(await c.buy()).wait()
assert.equal(await c.owned(a.address),true);assert.equal(await t.balanceOf(b.address),10000n)
await assert.rejects(c.buy.staticCall(),/Not eligible/)
await assert.rejects(c.connect(b).buy.staticCall(),/Not eligible/)
console.log('PASS merchant, bond, missing allowance, silent failure, payment, duplicate and self-purchase')
}finally{await local.disconnect()}
})()
