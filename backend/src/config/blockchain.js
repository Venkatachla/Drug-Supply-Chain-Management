// Blockchain configuration
require('dotenv').config();
const { ethers } = require('ethers');
const path = require('path');
const fs = require('fs');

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

// Initialize provider
const provider = new ethers.providers.JsonRpcProvider(
  process.env.ETHEREUM_RPC_URL || 'http://127.0.0.1:8545'
);

// Initialize signer
const signer = new ethers.Wallet(
  process.env.PRIVATE_KEY || '0x0000000000000000000000000000000000000000000000000000000000000000',
  provider
);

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
};
