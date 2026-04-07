// Blockchain configuration with remote network support
require('dotenv').config();
const { ethers } = require('ethers');
const path = require('path');
const fs = require('fs');

// Network configurations
const networkConfig = {
  sepolia: {
    name: 'Sepolia Testnet',
    chainId: 11155111,
    rpcUrl: process.env.SEPOLIA_RPC_URL || 'https://sepolia.infura.io/v3/YOUR_INFURA_KEY',
  },
  ethereum: {
    name: 'Ethereum Mainnet',
    chainId: 1,
    rpcUrl: process.env.ETHEREUM_MAINNET_RPC_URL || 'https://mainnet.infura.io/v3/YOUR_INFURA_KEY',
  },
  arbitrum: {
    name: 'Arbitrum One',
    chainId: 42161,
    rpcUrl: process.env.ARBITRUM_RPC_URL || 'https://arb1.arbitrum.io/rpc',
  },
  polygon: {
    name: 'Polygon Mainnet',
    chainId: 137,
    rpcUrl: process.env.POLYGON_RPC_URL || 'https://polygon-rpc.com',
  },
  localhost: {
    name: 'Local Hardhat',
    chainId: 31337,
    rpcUrl: 'http://127.0.0.1:8545',
  },
};

// Get current network
const currentNetwork = process.env.NETWORK || 'localhost';
const networkSettings = networkConfig[currentNetwork] || networkConfig.localhost;

// Get contract ABI
const getContractABI = () => {
  try {
    const abiPath = path.join(__dirname, process.env.CONTRACT_ABI_PATH || '../../blockchain/artifacts/contracts/DrugSupplyChain.sol/DrugSupplyChain.json');
    if (fs.existsSync(abiPath)) {
      const artifact = JSON.parse(fs.readFileSync(abiPath, 'utf8'));
      return artifact.abi;
    }
    console.warn('⚠️  Contract ABI file not found. Some features may not work.');
    return [];
  } catch (error) {
    console.warn('⚠️  Error reading contract ABI:', error.message);
    return [];
  }
};

// Determine RPC URL (prioritize explicit ETHEREUM_RPC_URL if set)
const getRpcUrl = () => {
  if (process.env.ETHEREUM_RPC_URL) {
    return process.env.ETHEREUM_RPC_URL;
  }
  return networkSettings.rpcUrl;
};

// Initialize provider
const rpcUrl = getRpcUrl();
console.log(`📡 Connecting to ${networkSettings.name} (${currentNetwork})`);
console.log(`🔗 RPC URL: ${rpcUrl.substring(0, 50)}...`);

const provider = new ethers.providers.JsonRpcProvider(rpcUrl);

// Initialize signer
const signer = new ethers.Wallet(
  process.env.PRIVATE_KEY || '0x0000000000000000000000000000000000000000000000000000000000000000',
  provider
);

// Verify connection on startup
provider.getNetwork().then(network => {
  console.log(`✅ Connected to network: ${network.name} (Chain ID: ${network.chainId})`);
}).catch(error => {
  console.warn('⚠️  Could not verify network connection:', error.message);
});

// Contract instance
const getContractInstance = () => {
  const contractAddress = process.env.CONTRACT_ADDRESS;
  const contractABI = getContractABI();
  
  if (!contractAddress) {
    console.warn('⚠️  CONTRACT_ADDRESS not configured in .env');
    return null;
  }

  if (contractABI.length === 0) {
    console.warn('⚠️  Contract ABI could not be loaded. Blockchain features will be limited.');
    return null;
  }

  try {
    const contract = new ethers.Contract(contractAddress, contractABI, signer);
    console.log('✅ Contract initialized:', contractAddress);
    return contract;
  } catch (error) {
    console.error('❌ Error initializing contract:', error.message);
    return null;
  }
};

module.exports = {
  provider,
  signer,
  getContractInstance,
  getContractABI,
  networkConfig,
  currentNetwork,
  networkSettings,
};
