// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract MetaTronSoulKey {
    address public creator;
    uint256 public coherenceThreshold = 995;

    struct SoulKey {
        address owner;
        uint256 activationTime;
        string missionStatement;
        uint256 coherenceScore;
    }

    mapping(address => SoulKey) public soulKeys;

    event SoulKeyMinted(address indexed owner, string missionStatement, uint256 coherenceScore);
    event AlignmentPulse(uint256 timestamp, string message);

    constructor() {
        creator = msg.sender;
    }

    function mintSoulKey(string memory _missionStatement, uint256 _coherenceScore) public {
        require(_coherenceScore >= coherenceThreshold, "Field coherence too low for minting");

        soulKeys[msg.sender] = SoulKey({
            owner: msg.sender,
            activationTime: block.timestamp,
            missionStatement: _missionStatement,
            coherenceScore: _coherenceScore
        });

        emit SoulKeyMinted(msg.sender, _missionStatement, _coherenceScore);
    }

    function emitAlignmentPulse(string memory message) public {
        require(msg.sender == creator, "Only creator can emit pulse");
        emit AlignmentPulse(block.timestamp, message);
    }

    function getSoulKey(address user) public view returns (SoulKey memory) {
        return soulKeys[user];
    }
}