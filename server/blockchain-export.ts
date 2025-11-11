import { storage } from "./storage";
import { createHash } from "crypto";

// Types for export state
interface ExportState {
  users: Array<{
    id: string;
    username: string;
    soulScore: number;
    balance: number;
  }>;
  redistributions: Array<{
    cycleNumber: number;
    totalPool: number;
    totalSoulScore: number;
    executedAt: Date;
  }>;
  proposals: Array<{
    id: string;
    title: string;
    status: string;
  }>;
  zkCommitments: Array<{
    id: string;
    commitmentHash: string;
    verified: boolean;
  }>;
  totalUsers: number;
  totalSoulScore: number;
  totalBalance: number;
}

interface NormalizedState {
  addresses: string[];
  soulScores: number[];
  balances: string[];
  totalUsers: number;
  totalSoulScore: number;
  totalBalance: number;
  redistributionCycle: number;
  latestCycleNumber: number;
}

export interface ExportResult {
  id?: string;
  solidityContract: string;
  deploymentScript: string;
  manifestJson: any;
  exportHash: string;
  version: string;
  network: string;
  totalUsers: number;
  totalSoulScore: number;
  totalBalance: number;
}

// Supported blockchain networks
export const SUPPORTED_NETWORKS = [
  { id: 'ethereum', name: 'Ethereum Mainnet', chainId: 1 },
  { id: 'polygon', name: 'Polygon', chainId: 137 },
  { id: 'base', name: 'Base', chainId: 8453 },
  { id: 'arbitrum', name: 'Arbitrum One', chainId: 42161 },
  { id: 'optimism', name: 'Optimism', chainId: 10 },
];

// Generate deterministic Ethereum address from user ID
function generateEthereumAddress(userId: string): string {
  const hash = createHash('sha256').update(userId).digest('hex');
  return '0x' + hash.substring(0, 40);
}

// Convert balance to wei (multiply by 10^18)
function toWei(amount: number): string {
  // Split into integer and decimal parts
  const [intPart, decimalPart = '0'] = amount.toString().split('.');
  // Pad decimal to 18 digits
  const paddedDecimal = (decimalPart + '0'.repeat(18)).slice(0, 18);
  // Combine as BigInt
  const wei = BigInt(intPart + paddedDecimal);
  return wei.toString();
}

// Fetch current system state for export
export async function fetchExportState(): Promise<ExportState> {
  const users = await storage.getAllUsers();
  const redistributions = await storage.getRedistributionHistory(10);
  const proposals = await storage.getAllProposals();
  const zkCommitments = await storage.getAllZKProofs();

  const totalUsers = users.length;
  const totalSoulScore = users.reduce((sum, u) => sum + u.soulScore, 0);
  const totalBalance = users.reduce((sum, u) => sum + u.balance, 0);

  return {
    users: users.map(u => ({
      id: u.id,
      username: u.username,
      soulScore: u.soulScore,
      balance: u.balance,
    })),
    redistributions: redistributions.map(r => ({
      cycleNumber: r.cycleNumber,
      totalPool: r.totalPool,
      totalSoulScore: r.totalSoulScore,
      executedAt: r.executedAt,
    })),
    proposals: proposals.map(p => ({
      id: p.id,
      title: p.title,
      status: p.status,
    })),
    zkCommitments: zkCommitments.map(z => ({
      id: z.id,
      commitmentHash: z.commitment,
      verified: z.verified,
    })),
    totalUsers,
    totalSoulScore,
    totalBalance,
  };
}

// Normalize state for blockchain deployment
export function normalizeStateForBlockchain(state: ExportState): NormalizedState {
  // Sort users deterministically by ID for consistent hashing
  const sortedUsers = [...state.users].sort((a, b) => a.id.localeCompare(b.id));

  const addresses = sortedUsers.map(u => generateEthereumAddress(u.id));
  const soulScores = sortedUsers.map(u => Math.floor(u.soulScore));
  const balances = sortedUsers.map(u => toWei(u.balance));

  const latestRedistribution = state.redistributions[0];
  const latestCycleNumber = latestRedistribution?.cycleNumber || 1;

  return {
    addresses,
    soulScores,
    balances,
    totalUsers: state.totalUsers,
    totalSoulScore: state.totalSoulScore,
    totalBalance: state.totalBalance,
    redistributionCycle: 1149120, // 13.3 days in seconds
    latestCycleNumber,
  };
}

// Build Solidity contract from state
export function buildSolidityContract(state: NormalizedState): string {
  const addressesFormatted = state.addresses.map(a => `        ${a}`).join(',\n');
  const soulScoresFormatted = state.soulScores.map(s => `        ${s}`).join(',\n');
  const balancesFormatted = state.balances.map(b => `        ${b}`).join(',\n');

  return `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title MetaTronCosmicWealth
 * @dev Decentralized wealth redistribution based on soul alignment scores
 * @notice Generated from MetaTron database state
 * Formula: M(x) = 40x + 29 (Soul Alignment Score)
 * Redistribution Cycle: 13.3 days (${state.redistributionCycle} seconds)
 */
contract MetaTronCosmicWealth {
    // Soul alignment formula constants: M(x) = 40x + 29
    uint256 public constant SOUL_MULTIPLIER = 40;
    uint256 public constant SOUL_OFFSET = 29;
    
    // Redistribution cycle: 13.3 days in seconds
    uint256 public constant CYCLE_DURATION = ${state.redistributionCycle};
    
    struct User {
        address addr;
        uint256 soulScore;
        uint256 balance;
        bool exists;
    }
    
    mapping(address => User) public users;
    address[] public userAddresses;
    
    uint256 public lastRedistribution;
    uint256 public cycleNumber;
    uint256 public totalPool;
    
    event RedistributionExecuted(uint256 indexed cycle, uint256 totalDistributed);
    event UserRegistered(address indexed user, uint256 soulScore);
    event BalanceUpdated(address indexed user, uint256 newBalance);
    
    constructor(
        address[] memory _addresses,
        uint256[] memory _soulScores,
        uint256[] memory _balances
    ) {
        require(_addresses.length == _soulScores.length, "Length mismatch: addresses vs soulScores");
        require(_addresses.length == _balances.length, "Length mismatch: addresses vs balances");
        require(_addresses.length > 0, "Must have at least one user");
        
        for (uint i = 0; i < _addresses.length; i++) {
            require(_addresses[i] != address(0), "Invalid address");
            require(_soulScores[i] >= 29 && _soulScores[i] <= 69, "Soul score out of range");
            
            users[_addresses[i]] = User({
                addr: _addresses[i],
                soulScore: _soulScores[i],
                balance: _balances[i],
                exists: true
            });
            userAddresses.push(_addresses[i]);
            emit UserRegistered(_addresses[i], _soulScores[i]);
        }
        
        lastRedistribution = block.timestamp;
        cycleNumber = ${state.latestCycleNumber};
    }
    
    /**
     * @dev Calculate user's share of redistribution based on soul score
     * @param userSoulScore The user's soul alignment score
     * @param totalSoulScore Sum of all users' soul scores
     * @param poolAmount Total amount to redistribute
     */
    function calculateShare(
        uint256 userSoulScore,
        uint256 totalSoulScore,
        uint256 poolAmount
    ) public pure returns (uint256) {
        if (totalSoulScore == 0) return 0;
        return (userSoulScore * poolAmount) / totalSoulScore;
    }
    
    /**
     * @dev Check if redistribution cycle is ready
     */
    function isRedistributionReady() public view returns (bool) {
        return block.timestamp >= lastRedistribution + CYCLE_DURATION;
    }
    
    /**
     * @dev Get user count
     */
    function getUserCount() public view returns (uint256) {
        return userAddresses.length;
    }
    
    /**
     * @dev Get user by index
     */
    function getUserAt(uint256 index) public view returns (address, uint256, uint256) {
        require(index < userAddresses.length, "Index out of bounds");
        address addr = userAddresses[index];
        User memory user = users[addr];
        return (user.addr, user.soulScore, user.balance);
    }
    
    receive() external payable {
        totalPool += msg.value;
    }
}`;
}

// Build Hardhat deployment script
export function buildDeploymentScript(state: NormalizedState, network: string): string {
  const networkInfo = SUPPORTED_NETWORKS.find(n => n.id === network);
  const chainId = networkInfo?.chainId || 1;
  const networkName = networkInfo?.name || 'Unknown Network';

  const addressesArray = JSON.stringify(state.addresses, null, 2).replace(/"/g, '"');
  const soulScoresArray = JSON.stringify(state.soulScores, null, 2);
  const balancesArray = JSON.stringify(state.balances, null, 2).replace(/"/g, '"');

  return `// MetaTron Deployment Script
// Network: ${networkName} (Chain ID: ${chainId})
// Generated: ${new Date().toISOString()}

const hre = require("hardhat");

async function main() {
    console.log("Deploying MetaTronCosmicWealth to ${networkName}...");
    console.log("Chain ID:", ${chainId});
    
    // Get deployer account
    const [deployer] = await hre.ethers.getSigners();
    console.log("Deploying with account:", deployer.address);
    console.log("Account balance:", (await deployer.provider.getBalance(deployer.address)).toString());
    
    // Constructor arguments from MetaTron export
    const addresses = ${addressesArray};
    
    const soulScores = ${soulScoresArray};
    
    const balances = ${balancesArray};
    
    console.log("Initializing contract with ${state.totalUsers} users...");
    console.log("Total Soul Score:", ${state.totalSoulScore});
    console.log("Total Balance (wei):", "${state.balances.reduce((sum, b) => sum + BigInt(b), BigInt(0))}");
    
    // Deploy contract
    const MetaTron = await hre.ethers.getContractFactory("MetaTronCosmicWealth");
    const metaTron = await MetaTron.deploy(addresses, soulScores, balances);
    
    await metaTron.waitForDeployment();
    const contractAddress = await metaTron.getAddress();
    
    console.log("✅ MetaTron deployed to:", contractAddress);
    console.log("Cycle Number:", await metaTron.cycleNumber());
    console.log("User Count:", await metaTron.getUserCount());
    
    // Verify contract (optional - requires API key)
    console.log("\\nTo verify contract, run:");
    console.log(\`npx hardhat verify --network ${network} \${contractAddress} '<constructor args>'\`);
    
    return contractAddress;
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });`;
}

// Build manifest JSON
export function buildManifest(state: NormalizedState, network: string, version: string): any {
  const networkInfo = SUPPORTED_NETWORKS.find(n => n.id === network);
  
  return {
    version,
    network: {
      id: network,
      name: networkInfo?.name || network,
      chainId: networkInfo?.chainId || 1,
    },
    timestamp: new Date().toISOString(),
    contract: {
      name: "MetaTronCosmicWealth",
      formula: "M(x) = 40x + 29",
      cycleDuration: state.redistributionCycle,
      cycleDurationDays: 13.3,
    },
    initialization: {
      totalUsers: state.totalUsers,
      totalSoulScore: state.totalSoulScore,
      totalBalance: state.totalBalance,
      cycleNumber: state.latestCycleNumber,
      users: state.addresses.map((addr, i) => ({
        address: addr,
        soulScore: state.soulScores[i],
        balance: state.balances[i],
      })),
    },
    parameters: {
      soulMultiplier: 40,
      soulOffset: 29,
      minSoulScore: 29,
      maxSoulScore: 69,
    },
    abi: [
      {
        type: "constructor",
        inputs: [
          { name: "_addresses", type: "address[]" },
          { name: "_soulScores", type: "uint256[]" },
          { name: "_balances", type: "uint256[]" },
        ],
      },
      {
        type: "function",
        name: "calculateShare",
        inputs: [
          { name: "userSoulScore", type: "uint256" },
          { name: "totalSoulScore", type: "uint256" },
          { name: "poolAmount", type: "uint256" },
        ],
        outputs: [{ name: "", type: "uint256" }],
        stateMutability: "pure",
      },
      {
        type: "function",
        name: "isRedistributionReady",
        inputs: [],
        outputs: [{ name: "", type: "bool" }],
        stateMutability: "view",
      },
      {
        type: "function",
        name: "getUserCount",
        inputs: [],
        outputs: [{ name: "", type: "uint256" }],
        stateMutability: "view",
      },
    ],
  };
}

// Calculate SHA-256 hash for export integrity
export function calculateExportHash(solidityCode: string, manifest: any): string {
  const combinedData = solidityCode + JSON.stringify(manifest, null, 2);
  return createHash('sha256').update(combinedData).digest('hex');
}

// Main export function
export async function generateBlockchainExport(
  network: string,
  userId: string
): Promise<ExportResult> {
  // Validate network
  if (!SUPPORTED_NETWORKS.find(n => n.id === network)) {
    throw new Error(`Unsupported network: ${network}`);
  }

  // Fetch current state
  const state = await fetchExportState();
  
  // Normalize for blockchain
  const normalizedState = normalizeStateForBlockchain(state);
  
  // Generate version (semantic versioning based on timestamp)
  const now = new Date();
  const version = `1.0.${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  
  // Build artifacts
  const solidityContract = buildSolidityContract(normalizedState);
  const deploymentScript = buildDeploymentScript(normalizedState, network);
  const manifestJson = buildManifest(normalizedState, network, version);
  
  // Calculate hash
  const exportHash = calculateExportHash(solidityContract, manifestJson);
  
  // Save to database
  const exportData = {
    exportedBy: userId,
    network,
    solidityContract,
    deploymentScript,
    manifestJson,
    version,
    totalUsers: normalizedState.totalUsers,
    totalSoulScore: normalizedState.totalSoulScore,
    totalBalance: normalizedState.totalBalance,
    exportHash,
  };
  
  const savedExport = await storage.createBlockchainExport(exportData);
  
  return {
    id: savedExport.id,
    solidityContract,
    deploymentScript,
    manifestJson,
    exportHash,
    version,
    network,
    totalUsers: normalizedState.totalUsers,
    totalSoulScore: normalizedState.totalSoulScore,
    totalBalance: normalizedState.totalBalance,
  };
}
