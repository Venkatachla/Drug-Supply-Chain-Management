// Fund the blockchain account used by backend
const { ethers } = require('ethers');
require('dotenv').config();

async function fundAccount() {
  try {
    const rpcUrl = process.env.ETHEREUM_RPC_URL || 'http://127.0.0.1:8545';
    const provider = new ethers.providers.JsonRpcProvider(rpcUrl);
    
    // Get the account that needs funding
    const accountToFund = process.env.PRIVATE_KEY;
    if (!accountToFund) {
      throw new Error('PRIVATE_KEY not configured in .env');
    }
    
    const signer = new ethers.Wallet(accountToFund, provider);
    const address = signer.address;
    
    console.log('📋 Account Details:');
    console.log('Address:', address);
    
    // Check current balance
    const balance = await provider.getBalance(address);
    console.log('Current Balance:', ethers.utils.formatEther(balance), 'ETH');
    
    if (balance.gt(ethers.utils.parseEther('1'))) {
      console.log('✅ Account already has sufficient funds (>1 ETH)');
      process.exit(0);
    }
    
    // Get a funded account (first hardhat account)
    const hardhatAccounts = await provider.listAccounts();
    if (hardhatAccounts.length === 0) {
      throw new Error('No Hardhat accounts available');
    }
    
    const funderAddress = hardhatAccounts[0];
    console.log('\n💰 Funding Account Details:');
    console.log('Funder:', funderAddress);
    
    // Create signer from funder
    const funderSigner = provider.getSigner(funderAddress);
    
    // Send ETH to the account
    const tx = await funderSigner.sendTransaction({
      to: address,
      value: ethers.utils.parseEther('10'), // Send 10 ETH
    });
    
    console.log('\n📤 Transaction sent:', tx.hash);
    const receipt = await tx.wait();
    console.log('✅ Transaction confirmed at block:', receipt.blockNumber);
    
    // Check new balance
    const newBalance = await provider.getBalance(address);
    console.log('\n✅ New Balance:', ethers.utils.formatEther(newBalance), 'ETH');
    console.log('✅ Account funding complete!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

fundAccount();
