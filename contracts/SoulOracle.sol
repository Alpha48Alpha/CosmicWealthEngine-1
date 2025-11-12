// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract SoulOracle {
    struct Contribution {
        string contributionType;
        string description;
        uint256 symbolicValue;
        uint256 timestamp;
        string ipfsHash;
    }
    
    mapping(address => Contribution[]) public userContributions;
    mapping(address => uint256) public spiritualContribution;
    
    uint256 public totalContributions;
    
    event ContributionRecorded(
        address indexed user,
        string contributionType,
        uint256 symbolicValue,
        string ipfsHash
    );
    
    function recordContribution(
        string memory _type,
        string memory _description,
        uint256 _symbolicValue,
        string memory _ipfsHash
    ) external {
        require(_symbolicValue > 0 && _symbolicValue <= 100, "Invalid value");
        
        Contribution memory newContribution = Contribution({
            contributionType: _type,
            description: _description,
            symbolicValue: _symbolicValue,
            timestamp: block.timestamp,
            ipfsHash: _ipfsHash
        });
        
        userContributions[msg.sender].push(newContribution);
        spiritualContribution[msg.sender] += _symbolicValue;
        totalContributions++;
        
        emit ContributionRecorded(msg.sender, _type, _symbolicValue, _ipfsHash);
    }
    
    function getUserContributions(address user) external view returns (Contribution[] memory) {
        return userContributions[user];
    }
}