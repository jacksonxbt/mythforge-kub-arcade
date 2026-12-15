// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
contract Eclipse {
    mapping(address=>uint8) public guardian;
    mapping(uint=>mapping(address=>uint8)) public best;
    event Bonded(address indexed player,uint8 species);
    event Record(address indexed player,uint indexed day,uint8 score,uint32 moves);
    function bind(uint8 species) external {
        require(species>0 && species<=5,"Invalid guardian");
        require(guardian[msg.sender]==0,"Already bonded");
        guardian[msg.sender]=species;
        emit Bonded(msg.sender,species);
    }
    function daily() public view returns(uint day,uint32 seed){
        day=block.timestamp/1 days;
        seed=uint32(uint(keccak256(abi.encode(address(this),day))));
    }
    // Two bits per move. A replay proves the sequence only, never human timing.
    function score(uint32 seed,uint32 moves) public pure returns(uint8 points){
        uint8 streak;
        for(uint i=0;i<12;i++){
            uint action=(moves>>(2*i))&3;
            if(action==1+(seed>>(2*i)&3)%3){
                streak++;
                points+=streak>=3?2:1;
            }else streak=0;
        }
    }
    function record(uint day,uint32 moves) external {
        require(guardian[msg.sender]!=0,"Bond first");
        (uint today,uint32 seed)=daily();
        require(day==today && moves<1<<24,"Bad replay");
        uint8 points=score(seed,moves);
        require(points>best[day][msg.sender],"No improvement");
        best[day][msg.sender]=points;
        emit Record(msg.sender,day,points,moves);
    }
}
