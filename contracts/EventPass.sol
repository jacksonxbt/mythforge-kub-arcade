// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
interface Bond { function guardian(address) external view returns(uint8); }
interface Coin {
    function decimals() external view returns(uint8);
    function balanceOf(address) external view returns(uint256);
    function transferFrom(address,address,uint256) external;
}
contract EventPass {
    Bond constant GAME = Bond(0x74858d35fF2E437C91862bFCbDF8f06CE6E5823F);
    Coin constant USDT = Coin(0x21CdC3706B8C7B1836Df0E533Dd884069521350B);
    uint256 public constant price = 10000;
    address public treasury;
    mapping(address => bool) public owned;
    event PassBought(address indexed buyer, address indexed merchant, uint256 amount, uint8 season);
    constructor(address merchant) {
        require(block.chainid == 96 && USDT.decimals()==6 && address(GAME).code.length>0,"Network");
        require(merchant!=address(0) && merchant!=address(this) && merchant!=msg.sender && merchant!=address(GAME) && merchant!=address(USDT),"Merchant");
        treasury=merchant;
    }
    function buy() external {
        require(msg.sender!=treasury && !owned[msg.sender],"Not eligible");
        require(GAME.guardian(msg.sender)!=0,"Bond first");
        owned[msg.sender]=true;
        uint256 beforeBalance=USDT.balanceOf(treasury);
        USDT.transferFrom(msg.sender,treasury,price);
        require(USDT.balanceOf(treasury)==beforeBalance+price,"Payment failed");
        emit PassBought(msg.sender,treasury,price,1);
    }
}
