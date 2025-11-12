// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./MetaTronToken.sol";

contract WealthRedistribution {
    MetaTronToken public token;
    
    uint256 public constant CYCLE_DURATION = 1148640; // 13.3 days in seconds
    uint256 public constant MILLISECOND_PRECISION = 1148640000; // 13.3 days in milliseconds
    uint256 public lastRedistribution;
    uint256 public cycleNumber;
    
    struct PoolInfo {
        uint256 totalAmount;
        uint256 totalSoulScore;
        uint256 participantCount;
    }
    
    PoolInfo public currentPool;
    mapping(address => uint256) public userShares;
    address[] public participants;
    
    event RedistributionTriggered(uint256 cycleNumber, uint256 totalAmount);
    event ShareCalculated(address indexed user, uint256 share);
    event DepositReceived(address indexed from, uint256 amount);
    
    constructor(address _tokenAddress) {
        token = MetaTronToken(_tokenAddress);
        lastRedistribution = block.timestamp;
        cycleNumber = 1;
    }
    
    function depositToPool() external payable {
        require(msg.value > 0, "Must deposit amount");
        currentPool.totalAmount += msg.value;
        
        uint256 soulScore = token.soulScores(msg.sender);
        if (userShares[msg.sender] == 0) {
            participants.push(msg.sender);
            currentPool.participantCount++;
        }
        
        currentPool.totalSoulScore += soulScore;
        userShares[msg.sender] += msg.value;
        
        emit DepositReceived(msg.sender, msg.value);
    }
    
    function triggerRedistribution() external {
        require(block.timestamp >= lastRedistribution + CYCLE_DURATION, "Cycle not complete");
        
        uint256 totalToDistribute = currentPool.totalAmount;
        
        for (uint256 i = 0; i < participants.length; i++) {
            address participant = participants[i];
            uint256 soulScore = token.soulScores(participant);
            
            if (soulScore > 0 && currentPool.totalSoulScore > 0) {
                uint256 share = (totalToDistribute * soulScore) / currentPool.totalSoulScore;
                payable(participant).transfer(share);
                emit ShareCalculated(participant, share);
            }
        }
        
        // Reset pool
        delete participants;
        currentPool = PoolInfo(0, 0, 0);
        for (uint256 i = 0; i < participants.length; i++) {
            delete userShares[participants[i]];
        }
        
        lastRedistribution = block.timestamp;
        cycleNumber++;
        
        emit RedistributionTriggered(cycleNumber, totalToDistribute);
    }
    
    function timeUntilNextCycle() external view returns (uint256) {
        uint256 nextCycle = lastRedistribution + CYCLE_DURATION;
        if (block.timestamp >= nextCycle) return 0;
        return nextCycle - block.timestamp;
    }
}