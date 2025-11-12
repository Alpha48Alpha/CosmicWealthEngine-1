// Contract ABIs (simplified for key functions)
export const METATRON_TOKEN_ABI = [
  {
    "inputs": [],
    "name": "name",
    "outputs": [{"type": "string"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "symbol",
    "outputs": [{"type": "string"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"type": "address"}],
    "name": "balanceOf",
    "outputs": [{"type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"type": "address"}],
    "name": "soulScores",
    "outputs": [{"type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"type": "uint256"}],
    "name": "calculateSoulScore",
    "outputs": [{"type": "uint256"}],
    "stateMutability": "pure",
    "type": "function"
  }
] as const;

export const WEALTH_REDISTRIBUTION_ABI = [
  {
    "inputs": [],
    "name": "depositToPool",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "triggerRedistribution",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "timeUntilNextCycle",
    "outputs": [{"type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "currentPool",
    "outputs": [
      {"name": "totalAmount", "type": "uint256"},
      {"name": "totalSoulScore", "type": "uint256"},
      {"name": "participantCount", "type": "uint256"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "cycleNumber",
    "outputs": [{"type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  }
] as const;

export const SOUL_ORACLE_ABI = [
  {
    "inputs": [
      {"name": "_type", "type": "string"},
      {"name": "_description", "type": "string"},
      {"name": "_symbolicValue", "type": "uint256"},
      {"name": "_ipfsHash", "type": "string"}
    ],
    "name": "recordContribution",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{"type": "address"}],
    "name": "getUserContributions",
    "outputs": [
      {
        "components": [
          {"name": "contributionType", "type": "string"},
          {"name": "description", "type": "string"},
          {"name": "symbolicValue", "type": "uint256"},
          {"name": "timestamp", "type": "uint256"},
          {"name": "ipfsHash", "type": "string"}
        ],
        "type": "tuple[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"type": "address"}],
    "name": "spiritualContribution",
    "outputs": [{"type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  }
] as const;

export const METATRON_DAO_ABI = [
  {
    "inputs": [
      {"name": "_description", "type": "string"},
      {"name": "_pattern", "type": "string"}
    ],
    "name": "createProposal",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"name": "proposalId", "type": "uint256"},
      {"name": "support", "type": "bool"}
    ],
    "name": "vote",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "proposalCount",
    "outputs": [{"type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  }
] as const;

// Contract addresses - Update these after deployment!
export const CONTRACT_ADDRESSES = {
  // Mainnet addresses (update after deployment)
  mainnet: {
    token: "0x0000000000000000000000000000000000000000",
    redistribution: "0x0000000000000000000000000000000000000000",
    oracle: "0x0000000000000000000000000000000000000000",
    dao: "0x0000000000000000000000000000000000000000",
    depositAddress: "0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f"
  },
  // Sepolia testnet addresses (update after deployment)
  sepolia: {
    token: "0x0000000000000000000000000000000000000000",
    redistribution: "0x0000000000000000000000000000000000000000",
    oracle: "0x0000000000000000000000000000000000000000",
    dao: "0x0000000000000000000000000000000000000000",
    depositAddress: "0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f"
  },
  // Polygon addresses
  polygon: {
    token: "0x0000000000000000000000000000000000000000",
    redistribution: "0x0000000000000000000000000000000000000000",
    oracle: "0x0000000000000000000000000000000000000000",
    dao: "0x0000000000000000000000000000000000000000",
    depositAddress: "0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f"
  }
} as const;

export function getContractAddresses(chainId: number) {
  switch (chainId) {
    case 1: // Ethereum Mainnet
      return CONTRACT_ADDRESSES.mainnet;
    case 11155111: // Sepolia
      return CONTRACT_ADDRESSES.sepolia;
    case 137: // Polygon
      return CONTRACT_ADDRESSES.polygon;
    default:
      return CONTRACT_ADDRESSES.sepolia; // Default to testnet
  }
}