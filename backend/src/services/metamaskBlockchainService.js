/**
 * MetaMask Blockchain Service
 * Handles all blockchain transactions using MetaMask-provided wallet signatures
 * Transactions are signed by the user's MetaMask wallet
 */

const { ethers } = require('ethers');
const path = require('path');
const fs = require('fs');

// Get contract ABI
const getContractABI = () => {
  try {
    const abiPath = path.join(
      __dirname,
      process.env.CONTRACT_ABI_PATH || '../../blockchain/artifacts/contracts/DrugSupplyChain.sol/DrugSupplyChain.json'
    );
    if (fs.existsSync(abiPath)) {
      const artifact = JSON.parse(fs.readFileSync(abiPath, 'utf8'));
      return artifact.abi;
    }
    console.warn('⚠️  Contract ABI file not found.');
    return [];
  } catch (error) {
    console.warn('⚠️  Error reading contract ABI:', error.message);
    return [];
  }
};

/**
 * Class to handle blockchain operations with MetaMask provider
 * Provider is injected by the frontend -> backend via HTTP
 */
class MetaMaskBlockchainService {
  constructor(userWalletAddress, rpcUrl) {
    this.userWalletAddress = userWalletAddress; // MetaMask wallet address (from frontend)
    this.rpcUrl = rpcUrl || process.env.ETHEREUM_RPC_URL || 'http://127.0.0.1:8545';
    this.provider = new ethers.providers.JsonRpcProvider(this.rpcUrl);
    this.contractAddress = process.env.CONTRACT_ADDRESS;
    this.contractABI = getContractABI();
  }

  /**
   * Get contract instance (read-only)
   */
  getContractInstance() {
    if (!this.contractAddress) {
      throw new Error('CONTRACT_ADDRESS not configured in .env');
    }

    if (this.contractABI.length === 0) {
      throw new Error('Contract ABI could not be loaded');
    }

    return new ethers.Contract(this.contractAddress, this.contractABI, this.provider);
  }

  /**
   * Create drug batch - MUST BE SIGNED BY METAMASK USER
   * Frontend must send signed transaction data
   */
  async createDrugBatch(
    name,
    batchNumber,
    manufacturingDate,
    expiryDate,
    quantity,
    ipfsHash,
    signedTxData
  ) {
    try {
      if (!signedTxData) {
        throw new Error('Signed transaction data required from MetaMask');
      }

      // Send the signed transaction
      const tx = await this.provider.sendTransaction(signedTxData);
      
      console.log('📤 Drug batch creation sent:', tx.hash);
      const receipt = await tx.wait();
      console.log('✅ Drug batch created:', receipt.transactionHash);

      return {
        success: true,
        transactionHash: tx.hash,
        blockNumber: receipt.blockNumber,
        message: 'Drug batch created successfully via MetaMask',
        blockchainStatus: 'online',
        walletAddress: this.userWalletAddress,
      };
    } catch (error) {
      console.error('❌ MetaMask Drug Batch Error:', error.message);
      return {
        success: false,
        error: error.message,
        blockchainStatus: 'error',
      };
    }
  }

  /**
   * Transfer drug ownership - MUST BE SIGNED BY METAMASK USER
   */
  async transferDrugOwnership(drugId, toAddress, location, notes, status, signedTxData) {
    try {
      if (!signedTxData) {
        throw new Error('Signed transaction data required from MetaMask');
      }

      // Validate addresses
      if (!ethers.utils.isAddress(toAddress)) {
        throw new Error('Invalid recipient wallet address');
      }

      const tx = await this.provider.sendTransaction(signedTxData);

      console.log('📤 Drug transfer sent:', tx.hash);
      const receipt = await tx.wait();
      console.log('✅ Drug transferred:', receipt.transactionHash);

      return {
        success: true,
        transactionHash: tx.hash,
        blockNumber: receipt.blockNumber,
        message: 'Drug ownership transferred successfully via MetaMask',
        blockchainStatus: 'online',
        fromWallet: this.userWalletAddress,
        toWallet: toAddress,
      };
    } catch (error) {
      console.error('❌ MetaMask Transfer Error:', error.message);
      return {
        success: false,
        error: error.message,
        blockchainStatus: 'error',
      };
    }
  }

  /**
   * Verify drug - READ operation (doesn't need signature)
   */
  async verifyDrug(drugId, batchNumber) {
    try {
      const contract = this.getContractInstance();

      // Call read function
      const drugData = await contract.getDrugBatch(batchNumber);

      return {
        success: true,
        verified: true,
        drugData: {
          name: drugData.name,
          batchNumber: drugData.batchNumber,
          creator: drugData.creator,
          expiryDate: new Date(drugData.expiryDate.toNumber() * 1000),
          quantity: drugData.quantity.toString(),
          status: drugData.status,
          ipfsHash: drugData.ipfsHash,
        },
      };
    } catch (error) {
      console.error('❌ Verification Error:', error.message);
      return {
        success: false,
        verified: false,
        error: error.message,
      };
    }
  }

  /**
   * Get drug history - READ operation
   */
  async getDrugHistory(batchNumber) {
    try {
      const contract = this.getContractInstance();
      const history = await contract.getDrugTransferHistory(batchNumber);

      return {
        success: true,
        history: history.map((record) => ({
          from: record.from,
          to: record.to,
          timestamp: new Date(record.timestamp.toNumber() * 1000),
          notes: record.notes,
        })),
      };
    } catch (error) {
      console.error('❌ History Error:', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Prepare transaction data for MetaMask signing
   * This is called by frontend before user signs in MetaMask
   */
  async prepareCreateDrugBatchTx(name, batchNumber, expiryDate, quantity, ipfsHash) {
    try {
      const contract = this.getContractInstance();
      
      // Prepare function call data
      const expTimestamp = Math.floor(new Date(expiryDate).getTime() / 1000);
      
      const txData = contract.interface.encodeFunctionData('createDrugBatch', [
        name,
        batchNumber,
        expTimestamp,
        quantity,
        ipfsHash,
      ]);

      return {
        success: true,
        txData: {
          to: this.contractAddress,
          data: txData,
          from: this.userWalletAddress,
          // User must estimate gas and add value
        },
      };
    } catch (error) {
      console.error('❌ TX Preparation Error:', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Estimate gas for a transaction
   */
  async estimateGas(to, data) {
    try {
      const estimatedGas = await this.provider.estimateGas({
        to,
        data,
        from: this.userWalletAddress,
      });

      return {
        success: true,
        gasEstimate: estimatedGas.toString(),
        gasPriceGwei: (await this.provider.getGasPrice()).toString(),
      };
    } catch (error) {
      console.error('❌ Gas Estimation Error:', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Get wallet balance
   */
  async getWalletBalance() {
    try {
      const balance = await this.provider.getBalance(this.userWalletAddress);
      return {
        success: true,
        balance: ethers.utils.formatEther(balance),
        balanceWei: balance.toString(),
      };
    } catch (error) {
      console.error('❌ Balance Fetch Error:', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Validate wallet address
   */
  static isValidAddress(address) {
    return ethers.utils.isAddress(address);
  }

  /**
   * Get transaction receipt
   */
  async getTransactionReceipt(txHash) {
    try {
      const receipt = await this.provider.getTransactionReceipt(txHash);
      return {
        success: true,
        receipt: {
          transactionHash: receipt.transactionHash,
          blockNumber: receipt.blockNumber,
          blockHash: receipt.blockHash,
          gasUsed: receipt.gasUsed.toString(),
          status: receipt.status === 1 ? 'success' : 'failed',
          timestamp: new Date().toISOString(),
        },
      };
    } catch (error) {
      console.error('❌ Receipt Error:', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  }
}

module.exports = MetaMaskBlockchainService;
