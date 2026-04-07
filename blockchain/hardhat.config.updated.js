require("@nomiclabs/hardhat-waffle");
require("@nomiclabs/hardhat-ethers");
require('dotenv').config();

// Get RPC URL based on network
const getRpcUrl = (network) => {
  const urls = {
    sepolia: process.env.SEPOLIA_RPC_URL || "https://sepolia.infura.io/v3/YOUR_INFURA_KEY",
    ethereum: process.env.ETHEREUM_MAINNET_RPC_URL || "https://mainnet.infura.io/v3/YOUR_INFURA_KEY",
    arbitrum: process.env.ARBITRUM_RPC_URL || "https://arb1.arbitrum.io/rpc",
    polygon: process.env.POLYGON_RPC_URL || "https://polygon-rpc.com",
  };
  return urls[network] || "http://127.0.0.1:8545";
};

const PRIVATE_KEY = process.env.PRIVATE_KEY || "0x1234567890123456789012345678901234567890123456789012345678901234";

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
    hardhat: {
      chainId: 31337,
    },
    localhost: {
      url: "http://127.0.0.1:8545",
    },
    // Sepolia Testnet
    sepolia: {
      url: getRpcUrl('sepolia'),
      accounts: [PRIVATE_KEY],
      chainId: 11155111,
    },
    // Ethereum Mainnet
    ethereum: {
      url: getRpcUrl('ethereum'),
      accounts: [PRIVATE_KEY],
      chainId: 1,
    },
    // Arbitrum One
    arbitrum: {
      url: getRpcUrl('arbitrum'),
      accounts: [PRIVATE_KEY],
      chainId: 42161,
    },
    // Polygon Mainnet
    polygon: {
      url: getRpcUrl('polygon'),
      accounts: [PRIVATE_KEY],
      chainId: 137,
    },
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts",
  },
  mocha: {
    timeout: 200000,
  },
};
