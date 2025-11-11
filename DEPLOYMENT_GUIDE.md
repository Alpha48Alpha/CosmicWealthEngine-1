# MetaTron Cosmic Wealth Engine - Deployment Guide

## Overview

This guide walks you through deploying the MetaTron smart contract to various blockchain networks and integrating it with the Web3 frontend. The MetaTron token (MTN) can be deployed to any EVM-compatible chain.

## Prerequisites

- Node.js 18+ installed
- Hardhat development environment
- RPC endpoint from Alchemy, Infura, or similar provider
- Wallet with native tokens for gas fees (ETH, MATIC, etc.)
- Private key for deployment wallet (never commit this!)

## Step 1: Export Smart Contract from MetaTron

1. Navigate to the **Blockchain Export** page in the MetaTron app
2. Select your target network:
   - Ethereum Mainnet (production)
   - Polygon (lower gas fees)
   - Base (Coinbase L2)
   - Arbitrum (optimistic rollup)
   - Optimism (optimistic rollup)
   - Sepolia (Ethereum testnet - recommended for testing)
3. Click **Generate Export**
4. Download the generated files:
   - `MetaTronToken.sol` - The ERC-20 token contract
   - `deploy.js` - Hardhat deployment script
   - `manifest.json` - Initial state and configuration

## Step 2: Set Up Hardhat Project

Create a new directory for your smart contract deployment:

```bash
mkdir metatron-contracts
cd metatron-contracts
npm init -y
```

Install Hardhat and required dependencies:

```bash
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox @nomiclabs/hardhat-ethers ethers
npm install dotenv
```

Initialize Hardhat:

```bash
npx hardhat
```

Select "Create a JavaScript project" when prompted.

## Step 3: Configure Hardhat

Create a `.env` file in the project root:

```env
# RPC Endpoints
ETHEREUM_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY
POLYGON_RPC_URL=https://polygon-mainnet.g.alchemy.com/v2/YOUR_API_KEY
BASE_RPC_URL=https://base-mainnet.g.alchemy.com/v2/YOUR_API_KEY
ARBITRUM_RPC_URL=https://arb-mainnet.g.alchemy.com/v2/YOUR_API_KEY
OPTIMISM_RPC_URL=https://opt-mainnet.g.alchemy.com/v2/YOUR_API_KEY
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY

# Deployment Wallet Private Key (NEVER COMMIT THIS!)
PRIVATE_KEY=your_wallet_private_key_here

# Etherscan API Keys for Contract Verification
ETHERSCAN_API_KEY=your_etherscan_api_key
POLYGONSCAN_API_KEY=your_polygonscan_api_key
BASESCAN_API_KEY=your_basescan_api_key
ARBISCAN_API_KEY=your_arbiscan_api_key
OPTIMISM_API_KEY=your_optimism_etherscan_api_key
```

Update `hardhat.config.js`:

```javascript
require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    ethereum: {
      url: process.env.ETHEREUM_RPC_URL,
      accounts: [process.env.PRIVATE_KEY],
      chainId: 1,
    },
    polygon: {
      url: process.env.POLYGON_RPC_URL,
      accounts: [process.env.PRIVATE_KEY],
      chainId: 137,
    },
    base: {
      url: process.env.BASE_RPC_URL,
      accounts: [process.env.PRIVATE_KEY],
      chainId: 8453,
    },
    arbitrum: {
      url: process.env.ARBITRUM_RPC_URL,
      accounts: [process.env.PRIVATE_KEY],
      chainId: 42161,
    },
    optimism: {
      url: process.env.OPTIMISM_RPC_URL,
      accounts: [process.env.PRIVATE_KEY],
      chainId: 10,
    },
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL,
      accounts: [process.env.PRIVATE_KEY],
      chainId: 11155111,
    },
  },
  etherscan: {
    apiKey: {
      mainnet: process.env.ETHERSCAN_API_KEY,
      polygon: process.env.POLYGONSCAN_API_KEY,
      base: process.env.BASESCAN_API_KEY,
      arbitrumOne: process.env.ARBISCAN_API_KEY,
      optimisticEthereum: process.env.OPTIMISM_API_KEY,
      sepolia: process.env.ETHERSCAN_API_KEY,
    },
  },
};
```

## Step 4: Add Contract Files

1. Copy the downloaded `MetaTronToken.sol` to `contracts/` directory
2. Copy the downloaded `deploy.js` to `scripts/` directory
3. Copy the downloaded `manifest.json` to the project root

## Step 5: Deploy to Testnet (Recommended First Step)

Before deploying to mainnet, always test on Sepolia testnet:

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

Expected output:
```
Deploying MetaTron Token to sepolia...
MetaTron Token deployed to: 0x1234567890abcdef1234567890abcdef12345678
Initial supply minted to: 0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f
Total Supply: 1000000 MTN
Deployment complete!
```

**Save the deployed contract address!** You'll need it for the frontend integration.

Test the deployment:

```bash
# Interact with the contract
npx hardhat console --network sepolia
```

```javascript
const MTN = await ethers.getContractFactory("MetaTronToken");
const mtn = await MTN.attach("YOUR_DEPLOYED_ADDRESS");
const balance = await mtn.balanceOf("0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f");
console.log("Balance:", ethers.utils.formatEther(balance));
```

## Step 6: Deploy to Mainnet

After successful testing, deploy to your target mainnet:

### Ethereum Mainnet
```bash
npx hardhat run scripts/deploy.js --network ethereum
```

### Polygon
```bash
npx hardhat run scripts/deploy.js --network polygon
```

### Base
```bash
npx hardhat run scripts/deploy.js --network base
```

### Arbitrum
```bash
npx hardhat run scripts/deploy.js --network arbitrum
```

### Optimism
```bash
npx hardhat run scripts/deploy.js --network optimism
```

## Step 7: Verify Contract on Block Explorer

Verifying your contract makes it transparent and trustable:

### Ethereum/Sepolia (Etherscan)
```bash
npx hardhat verify --network ethereum YOUR_CONTRACT_ADDRESS
```

### Polygon (Polygonscan)
```bash
npx hardhat verify --network polygon YOUR_CONTRACT_ADDRESS
```

### Base (Basescan)
```bash
npx hardhat verify --network base YOUR_CONTRACT_ADDRESS
```

### Arbitrum (Arbiscan)
```bash
npx hardhat verify --network arbitrum YOUR_CONTRACT_ADDRESS
```

### Optimism (Optimistic Etherscan)
```bash
npx hardhat verify --network optimism YOUR_CONTRACT_ADDRESS
```

## Step 8: Update Frontend Configuration

Update `client/src/pages/profile.tsx` with your deployed contract address:

```typescript
// Add at the top of the file
const MTN_CONTRACT_ADDRESS = "0xYourDeployedContractAddress";

// Optionally, create a config file for multi-chain deployments
// client/src/lib/contracts.ts
export const MTN_CONTRACTS = {
  ethereum: "0x...",
  polygon: "0x...",
  base: "0x...",
  arbitrum: "0x...",
  optimism: "0x...",
  sepolia: "0x...",
};
```

## Step 9: Enable Real Blockchain Withdrawals

To enable actual blockchain transactions (currently simulated), update the withdrawal flow in `profile.tsx`:

```typescript
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseUnits } from 'viem';

// In your component:
const { writeContract, data: hash } = useWriteContract();
const { isSuccess } = useWaitForTransactionReceipt({ hash });

const handleBlockchainWithdraw = async () => {
  // 1. Create pending withdrawal record
  const { withdrawal } = await apiRequest("POST", "/api/withdrawals/initiate", {
    amount,
    recipientAddress: walletAddress || DEPOSIT_ADDRESS,
    network: selectedNetwork
  });
  
  // 2. Send blockchain transaction
  writeContract({
    address: MTN_CONTRACT_ADDRESS,
    abi: [
      {
        "inputs": [
          { "name": "to", "type": "address" },
          { "name": "amount", "type": "uint256" }
        ],
        "name": "transfer",
        "outputs": [{ "name": "", "type": "bool" }],
        "stateMutability": "nonpayable",
        "type": "function"
      }
    ],
    functionName: 'transfer',
    args: [recipientAddress, parseUnits(amount.toString(), 18)]
  });
  
  // 3. Wait for confirmation and update withdrawal status
  if (isSuccess && hash) {
    await apiRequest("POST", `/api/withdrawals/${withdrawal.id}/confirm`, {
      txHash: hash,
      status: "confirmed"
    });
  }
};
```

## Gas Estimates

Typical gas usage for MetaTron operations:

| Operation | Estimated Gas | Cost on Ethereum (50 gwei) | Cost on Polygon (30 gwei) |
|-----------|---------------|----------------------------|---------------------------|
| Contract Deployment | ~2,000,000 | ~0.1 ETH (~$200) | ~0.06 MATIC (~$0.06) |
| Token Transfer | ~50,000 | ~0.0025 ETH (~$5) | ~0.0015 MATIC (~$0.001) |
| Approve | ~45,000 | ~0.00225 ETH (~$4.50) | ~0.00135 MATIC (~$0.001) |

*Note: Gas prices fluctuate. Use [Gas Tracker](https://etherscan.io/gastracker) for current estimates.*

## Networks Supported

### Mainnets
- **Ethereum**: High security, high gas fees, most liquidity
- **Polygon**: Low gas fees, fast transactions, good for microtransactions
- **Base**: Coinbase L2, low fees, growing ecosystem
- **Arbitrum**: Optimistic rollup, low fees, Ethereum security
- **Optimism**: Optimistic rollup, low fees, strong DeFi ecosystem

### Testnets
- **Sepolia**: Ethereum testnet, free test ETH from faucets

## Security Checklist

Before deploying to mainnet, ensure:

- [ ] Contract has been audited by a professional security firm
- [ ] All tests pass in the Hardhat test suite
- [ ] Deployment tested successfully on Sepolia testnet
- [ ] Contract source code verified on block explorer
- [ ] Multi-signature wallet set up for contract ownership
- [ ] Monitoring and alerting configured for contract events
- [ ] Emergency pause mechanism tested
- [ ] Token allocation matches the intended distribution
- [ ] Private keys stored securely (hardware wallet recommended)
- [ ] Team members trained on emergency response procedures

## Monitoring & Maintenance

### Set Up Monitoring

Use tools like:
- **Tenderly**: Real-time alerts and debugging
- **OpenZeppelin Defender**: Automated security monitoring
- **Dune Analytics**: Custom dashboards for token metrics

### Regular Tasks

- Monitor transaction volume and gas usage
- Check for unusual transfer patterns
- Review and respond to user support requests
- Update frontend as needed for network changes

## Troubleshooting

### "Insufficient funds for gas"
Ensure your deployment wallet has enough native tokens (ETH, MATIC, etc.) for gas fees.

### "Nonce too high"
Reset your Hardhat cache:
```bash
rm -rf cache artifacts
npx hardhat clean
```

### "Contract verification failed"
Ensure constructor arguments match deployment and you're using the exact Solidity version (0.8.20).

### "Transaction underpriced"
Increase gas price in hardhat.config.js:
```javascript
networks: {
  ethereum: {
    ...
    gasPrice: 60000000000, // 60 gwei
  }
}
```

## Support & Resources

- **MetaTron Documentation**: [Link to docs]
- **Hardhat Docs**: https://hardhat.org/docs
- **Etherscan**: https://etherscan.io
- **Alchemy RPC**: https://www.alchemy.com
- **Community Discord**: [Link to Discord]

## Legal & Compliance

**Important**: Deploying and operating a token may have legal implications depending on your jurisdiction. Consult with legal counsel regarding:

- Securities regulations (e.g., SEC in the US)
- Anti-money laundering (AML) requirements
- Know Your Customer (KYC) obligations
- Tax implications for token holders
- Terms of service and disclaimers

---

**Deployment Address**: `0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f`

This address receives the initial token supply and serves as the primary deposit address for the MetaTron Cosmic Wealth Engine.

---

*Last Updated: 2025*
*Version: 1.0.0*
