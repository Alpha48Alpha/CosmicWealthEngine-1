// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/utils/Address.sol";

/**
 * @title GovernorAutomation
 * @dev Smart contract for automated treasury batch execution with conditional rules
 */
contract GovernorAutomation is Ownable, ReentrancyGuard, Pausable {
    using Address for address;
    
    // Events
    event ProposalCreated(
        uint256 indexed proposalId,
        address proposer,
        address[] targets,
        uint256[] values,
        string[] signatures,
        bytes[] calldatas,
        string description
    );
    
    event ProposalExecuted(
        uint256 indexed proposalId,
        address executor
    );
    
    event RuleCreated(
        string indexed ruleId,
        RuleType ruleType,
        string description
    );
    
    event RuleExecuted(
        string indexed ruleId,
        address executor,
        bool success
    );
    
    event BatchExecuted(
        address[] targets,
        uint256[] values,
        bytes[] calldatas,
        string description,
        bool[] results
    );
    
    // Enums
    enum RuleType { BALANCE_THRESHOLD, TIME_BASED, VOTE_THRESHOLD }
    enum ProposalState { PENDING, ACTIVE, EXECUTED, REJECTED }
    
    // Structs
    struct Proposal {
        uint256 id;
        address proposer;
        address[] targets;
        uint256[] values;
        string[] signatures;
        bytes[] calldatas;
        string description;
        uint256 createdAt;
        uint256 executedAt;
        ProposalState state;
        uint256 forVotes;
        uint256 againstVotes;
        uint256 abstainVotes;
    }
    
    struct AutomationRule {
        string id;
        RuleType ruleType;
        bool enabled;
        uint256 threshold;
        address token;
        uint256 schedule;
        uint256 votePercentage;
        address[] targets;
        bytes[] calldatas;
        string description;
        uint256 lastExecuted;
        uint256 executionCount;
    }
    
    // State variables
    uint256 public proposalCount;
    uint256 public minVoteThreshold = 100; // Minimum votes to pass
    uint256 public executionDelay = 2 days;
    
    mapping(uint256 => Proposal) public proposals;
    mapping(string => AutomationRule) public rules;
    mapping(address => mapping(uint256 => bool)) public hasVoted;
    mapping(address => uint256) public votingPower;
    
    string[] public ruleIds;
    uint256[] public activeProposals;
    
    // Modifiers
    modifier validProposal(uint256 proposalId) {
        require(proposalId > 0 && proposalId <= proposalCount, "Invalid proposal");
        _;
    }
    
    modifier ruleExists(string memory ruleId) {
        require(bytes(rules[ruleId].id).length > 0, "Rule does not exist");
        _;
    }
    
    constructor() {
        // Initialize with default voting power for owner
        votingPower[msg.sender] = 100;
    }
    
    // ==================== Proposal Functions ====================
    
    /**
     * @dev Create a batch proposal
     */
    function createProposal(
        address[] memory targets,
        uint256[] memory values,
        string[] memory signatures,
        bytes[] memory calldatas,
        string memory description
    ) external returns (uint256) {
        require(
            targets.length == values.length &&
            targets.length == signatures.length &&
            targets.length == calldatas.length,
            "Mismatched arrays"
        );
        require(targets.length > 0, "Empty proposal");
        require(bytes(description).length > 0, "Empty description");
        
        proposalCount++;
        uint256 proposalId = proposalCount;
        
        proposals[proposalId] = Proposal({
            id: proposalId,
            proposer: msg.sender,
            targets: targets,
            values: values,
            signatures: signatures,
            calldatas: calldatas,
            description: description,
            createdAt: block.timestamp,
            executedAt: 0,
            state: ProposalState.PENDING,
            forVotes: 0,
            againstVotes: 0,
            abstainVotes: 0
        });
        
        activeProposals.push(proposalId);
        
        emit ProposalCreated(
            proposalId,
            msg.sender,
            targets,
            values,
            signatures,
            calldatas,
            description
        );
        
        return proposalId;
    }
    
    /**
     * @dev Vote on a proposal
     */
    function vote(uint256 proposalId, uint8 voteType) 
        external 
        validProposal(proposalId) 
    {
        require(!hasVoted[msg.sender][proposalId], "Already voted");
        require(proposals[proposalId].state == ProposalState.PENDING, "Not active");
        require(voteType <= 2, "Invalid vote type");
        
        uint256 power = votingPower[msg.sender];
        require(power > 0, "No voting power");
        
        hasVoted[msg.sender][proposalId] = true;
        
        if (voteType == 0) {
            proposals[proposalId].forVotes += power;
        } else if (voteType == 1) {
            proposals[proposalId].againstVotes += power;
        } else {
            proposals[proposalId].abstainVotes += power;
        }
        
        // Auto-activate if threshold met
        if (proposals[proposalId].forVotes >= minVoteThreshold) {
            proposals[proposalId].state = ProposalState.ACTIVE;
        }
    }
    
    /**
     * @dev Execute a proposal
     */
    function executeProposal(uint256 proposalId) 
        external 
        nonReentrant
        validProposal(proposalId)
    {
        Proposal storage proposal = proposals[proposalId];
        require(proposal.state == ProposalState.ACTIVE, "Not executable");
        require(
            block.timestamp >= proposal.createdAt + executionDelay,
            "Execution delay not met"
        );
        
        proposal.state = ProposalState.EXECUTED;
        proposal.executedAt = block.timestamp;
        
        // Execute batch
        bool[] memory results = _executeBatch(
            proposal.targets,
            proposal.values,
            proposal.calldatas
        );
        
        emit ProposalExecuted(proposalId, msg.sender);
        emit BatchExecuted(
            proposal.targets,
            proposal.values,
            proposal.calldatas,
            proposal.description,
            results
        );
        
        // Remove from active proposals
        _removeFromActive(proposalId);
    }
    
    // ==================== Automation Functions ====================
    
    /**
     * @dev Create an automation rule
     */
    function createRule(
        string memory ruleId,
        RuleType ruleType,
        uint256 threshold,
        address token,
        address[] memory targets,
        bytes[] memory calldatas,
        string memory description
    ) external onlyOwner {
        require(bytes(ruleId).length > 0, "Empty rule ID");
        require(bytes(rules[ruleId].id).length == 0, "Rule already exists");
        require(targets.length == calldatas.length, "Mismatched arrays");
        
        rules[ruleId] = AutomationRule({
            id: ruleId,
            ruleType: ruleType,
            enabled: true,
            threshold: threshold,
            token: token,
            schedule: 0,
            votePercentage: 0,
            targets: targets,
            calldatas: calldatas,
            description: description,
            lastExecuted: 0,
            executionCount: 0
        });
        
        ruleIds.push(ruleId);
        
        emit RuleCreated(ruleId, ruleType, description);
    }
    
    /**
     * @dev Toggle rule enabled status
     */
    function toggleRule(string memory ruleId) 
        external 
        onlyOwner 
        ruleExists(ruleId) 
    {
        rules[ruleId].enabled = !rules[ruleId].enabled;
    }
    
    /**
     * @dev Check if a rule condition is met
     */
    function checkCondition(string memory ruleId) 
        public 
        view 
        ruleExists(ruleId)
        returns (bool) 
    {
        AutomationRule memory rule = rules[ruleId];
        
        if (!rule.enabled) {
            return false;
        }
        
        if (rule.ruleType == RuleType.BALANCE_THRESHOLD) {
            // Check token balance
            if (rule.token == address(0)) {
                return address(this).balance >= rule.threshold;
            } else {
                // Would need IERC20 interface for token balance check
                return false; // Placeholder
            }
        } else if (rule.ruleType == RuleType.TIME_BASED) {
            // Check if enough time has passed
            return block.timestamp >= rule.lastExecuted + rule.schedule;
        } else if (rule.ruleType == RuleType.VOTE_THRESHOLD) {
            // Check if vote percentage met (simplified)
            return rule.votePercentage >= 50;
        }
        
        return false;
    }
    
    /**
     * @dev Execute conditional batch based on rule
     */
    function executeConditionalBatch(
        string memory ruleId,
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas,
        string memory description
    ) external onlyOwner nonReentrant {
        // Check condition first
        require(checkCondition(ruleId), "Condition not met");
        
        // Update rule execution info
        rules[ruleId].lastExecuted = block.timestamp;
        rules[ruleId].executionCount++;
        
        // Execute batch
        bool[] memory results = _executeBatch(targets, values, calldatas);
        
        emit RuleExecuted(ruleId, msg.sender, true);
        emit BatchExecuted(targets, values, calldatas, description, results);
    }
    
    /**
     * @dev Simulate batch execution without state changes
     */
    function simulateBatch(
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas
    ) external view returns (bool[] memory results) {
        require(
            targets.length == values.length &&
            targets.length == calldatas.length,
            "Mismatched arrays"
        );
        
        results = new bool[](targets.length);
        
        for (uint256 i = 0; i < targets.length; i++) {
            // Simulate call without executing
            (bool success,) = targets[i].staticcall(calldatas[i]);
            results[i] = success;
        }
    }
    
    // ==================== Internal Functions ====================
    
    /**
     * @dev Internal batch execution
     */
    function _executeBatch(
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas
    ) internal returns (bool[] memory results) {
        results = new bool[](targets.length);
        
        for (uint256 i = 0; i < targets.length; i++) {
            (bool success,) = targets[i].call{value: values[i]}(calldatas[i]);
            results[i] = success;
            
            // Optional: require all calls to succeed
            // require(success, "Batch execution failed");
        }
    }
    
    /**
     * @dev Remove proposal from active list
     */
    function _removeFromActive(uint256 proposalId) internal {
        for (uint256 i = 0; i < activeProposals.length; i++) {
            if (activeProposals[i] == proposalId) {
                activeProposals[i] = activeProposals[activeProposals.length - 1];
                activeProposals.pop();
                break;
            }
        }
    }
    
    // ==================== View Functions ====================
    
    /**
     * @dev Get proposal details
     */
    function getProposal(uint256 proposalId) 
        external 
        view 
        validProposal(proposalId)
        returns (Proposal memory) 
    {
        return proposals[proposalId];
    }
    
    /**
     * @dev Get rule details
     */
    function getRule(string memory ruleId) 
        external 
        view 
        ruleExists(ruleId)
        returns (AutomationRule memory) 
    {
        return rules[ruleId];
    }
    
    /**
     * @dev Get all active proposal IDs
     */
    function getActiveProposals() external view returns (uint256[] memory) {
        return activeProposals;
    }
    
    /**
     * @dev Get all rule IDs
     */
    function getAllRuleIds() external view returns (string[] memory) {
        return ruleIds;
    }
    
    /**
     * @dev Calculate gas estimate for batch
     */
    function estimateBatchGas(
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas
    ) external view returns (uint256 totalGas) {
        for (uint256 i = 0; i < targets.length; i++) {
            // Estimate 100k gas per call (simplified)
            totalGas += 100000;
        }
    }
    
    // ==================== Admin Functions ====================
    
    /**
     * @dev Set minimum vote threshold
     */
    function setMinVoteThreshold(uint256 threshold) external onlyOwner {
        minVoteThreshold = threshold;
    }
    
    /**
     * @dev Set execution delay
     */
    function setExecutionDelay(uint256 delay) external onlyOwner {
        executionDelay = delay;
    }
    
    /**
     * @dev Set voting power for an address
     */
    function setVotingPower(address voter, uint256 power) external onlyOwner {
        votingPower[voter] = power;
    }
    
    /**
     * @dev Pause contract
     */
    function pause() external onlyOwner {
        _pause();
    }
    
    /**
     * @dev Unpause contract
     */
    function unpause() external onlyOwner {
        _unpause();
    }
    
    /**
     * @dev Withdraw funds (emergency)
     */
    function withdraw(address token, uint256 amount) external onlyOwner {
        if (token == address(0)) {
            payable(msg.sender).transfer(amount);
        } else {
            // Would need IERC20 interface for token transfer
        }
    }
    
    // Receive function to accept ETH
    receive() external payable {}
}