// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./MetaTronToken.sol";

contract MetaTronDAO {
    MetaTronToken public token;
    
    struct Proposal {
        string description;
        string patternGrammar; // DSL pattern
        uint256 voteCount;
        uint256 againstCount;
        uint256 deadline;
        bool executed;
        mapping(address => bool) hasVoted;
    }
    
    mapping(uint256 => Proposal) public proposals;
    uint256 public proposalCount;
    
    event ProposalCreated(uint256 indexed id, string description, uint256 deadline);
    event VoteCast(uint256 indexed proposalId, address indexed voter, bool support, uint256 weight);
    event ProposalExecuted(uint256 indexed id);
    
    constructor(address _tokenAddress) {
        token = MetaTronToken(_tokenAddress);
    }
    
    function createProposal(string memory _description, string memory _pattern) external {
        require(token.soulScores(msg.sender) >= 30, "Insufficient soul score");
        
        proposalCount++;
        Proposal storage prop = proposals[proposalCount];
        prop.description = _description;
        prop.patternGrammar = _pattern;
        prop.deadline = block.timestamp + 7 days;
        prop.executed = false;
        
        emit ProposalCreated(proposalCount, _description, prop.deadline);
    }
    
    function vote(uint256 proposalId, bool support) external {
        Proposal storage prop = proposals[proposalId];
        require(block.timestamp < prop.deadline, "Voting ended");
        require(!prop.hasVoted[msg.sender], "Already voted");
        
        uint256 weight = token.soulScores(msg.sender);
        require(weight > 0, "No voting power");
        
        prop.hasVoted[msg.sender] = true;
        
        if (support) {
            prop.voteCount += weight;
        } else {
            prop.againstCount += weight;
        }
        
        emit VoteCast(proposalId, msg.sender, support, weight);
    }
    
    function executeProposal(uint256 proposalId) external {
        Proposal storage prop = proposals[proposalId];
        require(block.timestamp > prop.deadline, "Voting not ended");
        require(!prop.executed, "Already executed");
        require(prop.voteCount > prop.againstCount, "Proposal rejected");
        
        prop.executed = true;
        
        // Execute the proposal logic here
        // For now, just emit an event
        emit ProposalExecuted(proposalId);
    }
}