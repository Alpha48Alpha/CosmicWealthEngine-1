import { http, createConfig } from 'wagmi';
import { mainnet, polygon, arbitrum, optimism, bsc, avalanche, sepolia } from 'wagmi/chains';
import { injected, metaMask, walletConnect } from 'wagmi/connectors';

// Configure supported chains
export const chains = [mainnet, polygon, bsc, arbitrum, optimism, avalanche, sepolia] as const;

// Create wagmi config
export const config = createConfig({
  chains,
  connectors: [
    injected(),
    metaMask(),
    walletConnect({ 
      projectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || 'demo-project-id'
    }),
  ],
  transports: {
    [mainnet.id]: http(),
    [polygon.id]: http(),
    [bsc.id]: http(),
    [arbitrum.id]: http(),
    [optimism.id]: http(),
    [avalanche.id]: http(),
    [sepolia.id]: http(),
  },
});

// Contract addresses per network
export const CONTRACTS = {
  [mainnet.id]: {
    MetaTronToken: '0x0000000000000000000000000000000000000000', // To be deployed
    WealthRedistribution: '0x0000000000000000000000000000000000000000',
    SoulOracle: '0x0000000000000000000000000000000000000000',
    MetaTronDAO: '0x0000000000000000000000000000000000000000',
    MetaTronTreasury: '0x0000000000000000000000000000000000000000',
    WellBeingFund: '0x0000000000000000000000000000000000000000',
    DEPOSIT_ADDRESS: '0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f',
  },
  [polygon.id]: {
    MetaTronToken: '0x0000000000000000000000000000000000000000',
    WealthRedistribution: '0x0000000000000000000000000000000000000000',
    SoulOracle: '0x0000000000000000000000000000000000000000',
    MetaTronDAO: '0x0000000000000000000000000000000000000000',
    MetaTronTreasury: '0x0000000000000000000000000000000000000000',
    WellBeingFund: '0x0000000000000000000000000000000000000000',
    DEPOSIT_ADDRESS: '0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f',
  },
  [bsc.id]: {
    MetaTronToken: '0x0000000000000000000000000000000000000000',
    WealthRedistribution: '0x0000000000000000000000000000000000000000',
    SoulOracle: '0x0000000000000000000000000000000000000000',
    MetaTronDAO: '0x0000000000000000000000000000000000000000',
    MetaTronTreasury: '0x0000000000000000000000000000000000000000',
    WellBeingFund: '0x0000000000000000000000000000000000000000',
    DEPOSIT_ADDRESS: '0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f',
  },
  [arbitrum.id]: {
    MetaTronToken: '0x0000000000000000000000000000000000000000',
    WealthRedistribution: '0x0000000000000000000000000000000000000000',
    SoulOracle: '0x0000000000000000000000000000000000000000',
    MetaTronDAO: '0x0000000000000000000000000000000000000000',
    MetaTronTreasury: '0x0000000000000000000000000000000000000000',
    WellBeingFund: '0x0000000000000000000000000000000000000000',
    DEPOSIT_ADDRESS: '0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f',
  },
  [optimism.id]: {
    MetaTronToken: '0x0000000000000000000000000000000000000000',
    WealthRedistribution: '0x0000000000000000000000000000000000000000',
    SoulOracle: '0x0000000000000000000000000000000000000000',
    MetaTronDAO: '0x0000000000000000000000000000000000000000',
    MetaTronTreasury: '0x0000000000000000000000000000000000000000',
    WellBeingFund: '0x0000000000000000000000000000000000000000',
    DEPOSIT_ADDRESS: '0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f',
  },
  [avalanche.id]: {
    MetaTronToken: '0x0000000000000000000000000000000000000000',
    WealthRedistribution: '0x0000000000000000000000000000000000000000',
    SoulOracle: '0x0000000000000000000000000000000000000000',
    MetaTronDAO: '0x0000000000000000000000000000000000000000',
    MetaTronTreasury: '0x0000000000000000000000000000000000000000',
    WellBeingFund: '0x0000000000000000000000000000000000000000',
    DEPOSIT_ADDRESS: '0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f',
  },
  [sepolia.id]: {
    MetaTronToken: '0x0000000000000000000000000000000000000000',
    WealthRedistribution: '0x0000000000000000000000000000000000000000',
    SoulOracle: '0x0000000000000000000000000000000000000000',
    MetaTronDAO: '0x0000000000000000000000000000000000000000',
    MetaTronTreasury: '0x0000000000000000000000000000000000000000',
    WellBeingFund: '0x0000000000000000000000000000000000000000',
    DEPOSIT_ADDRESS: '0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f',
  },
};

// Network details for UI
export const NETWORK_INFO: Record<number, { name: string; symbol: string; explorer: string; rpcUrl: string }> = {
  [mainnet.id]: {
    name: 'Ethereum',
    symbol: 'ETH',
    explorer: 'https://etherscan.io',
    rpcUrl: 'https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY',
  },
  [polygon.id]: {
    name: 'Polygon',
    symbol: 'MATIC',
    explorer: 'https://polygonscan.com',
    rpcUrl: 'https://polygon-rpc.com',
  },
  [bsc.id]: {
    name: 'BNB Chain',
    symbol: 'BNB',
    explorer: 'https://bscscan.com',
    rpcUrl: 'https://bsc-dataseed.binance.org',
  },
  [arbitrum.id]: {
    name: 'Arbitrum',
    symbol: 'ETH',
    explorer: 'https://arbiscan.io',
    rpcUrl: 'https://arb1.arbitrum.io/rpc',
  },
  [optimism.id]: {
    name: 'Optimism',
    symbol: 'ETH',
    explorer: 'https://optimistic.etherscan.io',
    rpcUrl: 'https://mainnet.optimism.io',
  },
  [avalanche.id]: {
    name: 'Avalanche',
    symbol: 'AVAX',
    explorer: 'https://snowtrace.io',
    rpcUrl: 'https://api.avax.network/ext/bc/C/rpc',
  },
  [sepolia.id]: {
    name: 'Sepolia Testnet',
    symbol: 'ETH',
    explorer: 'https://sepolia.etherscan.io',
    rpcUrl: 'https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY',
  },
};
