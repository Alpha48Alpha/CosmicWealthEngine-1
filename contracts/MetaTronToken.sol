// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract MetaTronToken is ERC20, Ownable {
    mapping(address => uint256) public soulScores;
    mapping(address => uint256) public lastContribution;
    
    uint256 public constant COSMIC_MULTIPLIER = 40;
    uint256 public constant BASE_ALIGNMENT = 29;
    
    event SoulScoreUpdated(address indexed user, uint256 score);
    event TokensRewarded(address indexed user, uint256 amount, uint256 multiplier);
    
    constructor() ERC20("MetaTron", "MTN") Ownable(msg.sender) {
        _mint(msg.sender, 1000000 * 10**decimals()); // 1M initial supply
    }
    
    function calculateSoulScore(uint256 contribution) public pure returns (uint256) {
        // M(x) = 40x + 29
        return (contribution * COSMIC_MULTIPLIER) + BASE_ALIGNMENT;
    }
    
    function updateSoulScore(address user, uint256 contribution) external onlyOwner {
        uint256 score = calculateSoulScore(contribution);
        soulScores[user] = score;
        lastContribution[user] = block.timestamp;
        emit SoulScoreUpdated(user, score);
    }
    
    function rewardTokens(address user, uint256 baseAmount, uint256 multiplier) external onlyOwner {
        uint256 reward = baseAmount * multiplier;
        _mint(user, reward);
        emit TokensRewarded(user, reward, multiplier);
    }
}