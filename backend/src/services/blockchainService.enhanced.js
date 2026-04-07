/**
 * Ethereum MetaMask Wallet Transaction Service
 * Handles all blockchain transactions using ethers.js
 * Supports MetaMask wallet integration
 */

const { ethers } = require('ethers');

class BlockchainService {
  constructor() {
    this.provider = null;
    this.contract = null;
    this.signer = null;
    this.contractAddress = process.env.CONTRACT_ADDRESS;
    this.chainId = parseInt(process.env.ETHEREUM_CHAIN_ID || '31337');
    this.rpcUrl = process.env.ETHEREUM_RPC_URL;
  }

  /**
   * Initialize blockchain connection (for backend/server-side)
   */
  async initialize() {
    try {
      // Connect to Ethereum RPC
      this.provider = new ethers.JsonRpcProvider(this.rpcUrl);

      // Get signer (for backend transactions)
      const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, this.provider);
      this.signer = wallet;

      console.log(`✓ Blockchain connected: ${this.rpcUrl}`);
      console.log(`✓ Signer address: ${wallet.address}`);
      console.log(`✓ Chain ID: ${this.chainId}`);

      return true;
    } catch (error) {
      console.error('Blockchain initialization failed:', error);
      throw error;
    }
  }

  /**
   * Get connected provider (for frontend/MetaMask)
   */
  getProvider() {
    return this.provider;
  }

  /**
   * Send transaction to contract
   * @param {string} method - Contract method name
   * @param {array} params - Method parameters
   * @returns {object} Transaction receipt
   */
  async sendTransaction(method, params = []) {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized');
      }

      // Call contract method
      const tx = await this.contract[method](...params);
      
      // Wait for confirmation
      const receipt = await tx.wait(1);

      console.log(`✓ Transaction successful: ${receipt.hash}`);
      return {
        success: true,
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      };
    } catch (error) {
      console.error(`✗ Transaction failed for ${method}:`, error);
      throw error;
    }
  }

  /**
   * Read contract state (no transaction)
   * @param {string} method - Contract method name
   * @param {array} params - Method parameters
   * @returns {any} Method return value
   */
  async readContract(method, params = []) {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized');
      }

      const result = await this.contract[method](...params);
      return result;
    } catch (error) {
      console.error(`✗ Contract read failed for ${method}:`, error);
      throw error;
    }
  }

  /**
   * Transfer tokens (ERC-20)
   * @param {string} toAddress - Recipient address
   * @param {string} amount - Amount to transfer (in wei)
   * @returns {object} Transaction result
   */
  async transferTokens(toAddress, amount) {
    try {
      // Validate address
      if (!ethers.isAddress(toAddress)) {
        throw new Error('Invalid recipient address');
      }

      // Validate amount
      const amountBN = ethers.parseUnits(amount.toString(), 18);

      // Send transaction
      const tx = await this.contract.transfer(toAddress, amountBN);
      const receipt = await tx.wait(1);

      return {
        success: true,
        txHash: receipt.hash,
        from: this.signer.address,
        to: toAddress,
        amount: amount,
        blockNumber: receipt.blockNumber
      };
    } catch (error) {
      console.error('Token transfer failed:', error);
      throw error;
    }
  }

  /**
   * Get token balance
   * @param {string} address - Wallet address
   * @returns {string} Balance in ether format
   */
  async getBalance(address) {
    try {
      if (!ethers.isAddress(address)) {
        throw new Error('Invalid address format');
      }

      const balance = await this.contract.balanceOf(address);
      return ethers.formatUnits(balance, 18);
    } catch (error) {
      console.error('Failed to get balance:', error);
      throw error;
    }
  }

  /**
   * Get ETH balance (not token balance)
   * @param {string} address - Wallet address
   * @returns {string} ETH balance
   */
  async getEthBalance(address) {
    try {
      const balance = await this.provider.getBalance(address);
      return ethers.formatEther(balance);
    } catch (error) {
      console.error('Failed to get ETH balance:', error);
      throw error;
    }
  }

  /**
   * Verify wallet signature (for MetaMask)
   * @param {string} message - Original message
   * @param {string} signature - Signed message
   * @param {string} address - Signer address
   * @returns {boolean} True if signature valid
   */
  verifySignature(message, signature, address) {
    try {
      const recovered = ethers.verifyMessage(message, signature);
      return recovered.toLowerCase() === address.toLowerCase();
    } catch (error) {
      console.error('Signature verification failed:', error);
      return false;
    }
  }

  /**
   * Get current gas price
   * @returns {object} Gas price information
   */
  async getGasPrice() {
    try {
      const feeData = await this.provider.getFeeData();
      return {
        gasPrice: ethers.formatUnits(feeData.gasPrice, 'gwei'),
        maxFeePerGas: ethers.formatUnits(feeData.maxFeePerGas, 'gwei'),
        maxPriorityFeePerGas: ethers.formatUnits(feeData.maxPriorityFeePerGas, 'gwei')
      };
    } catch (error) {
      console.error('Failed to get gas price:', error);
      throw error;
    }
  }

  /**
   * Get transaction receipt
   * @param {string} txHash - Transaction hash
   * @returns {object} Transaction details
   */
  async getTransactionReceipt(txHash) {
    try {
      const receipt = await this.provider.getTransactionReceipt(txHash);
      if (!receipt) {
        throw new Error('Transaction not found');
      }

      return {
        hash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString(),
        status: receipt.status === 1 ? 'success' : 'failed',
        to: receipt.to,
        from: receipt.from
      };
    } catch (error) {
      console.error('Failed to get transaction receipt:', error);
      throw error;
    }
  }

  /**
   * Estimate gas for transaction
   * @param {string} method - Contract method
   * @param {array} params - Parameters
   * @returns {string} Estimated gas
   */
  async estimateGas(method, params = []) {
    try {
      const gasEstimate = await this.contract[method].estimateGas(...params);
      return ethers.formatUnits(gasEstimate, 0);
    } catch (error) {
      console.error('Gas estimation failed:', error);
      throw error;
    }
  }

  /**
   * Send signed transaction (for MetaMask)
   * @param {string} signedTx - Signed transaction data
   * @returns {object} Transaction result
   */
  async sendSignedTransaction(signedTx) {
    try {
      const tx = await this.provider.broadcastTransaction(signedTx);
      const receipt = await tx.wait(1);

      return {
        success: true,
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        status: 'confirmed'
      };
    } catch (error) {
      console.error('Failed to send signed transaction:', error);
      throw error;
    }
  }

  /**
   * Get network information
   * @returns {object} Network details
   */
  async getNetworkInfo() {
    try {
      const network = await this.provider.getNetwork();
      const block = await this.provider.getBlock('latest');

      return {
        chainId: network.chainId,
        name: network.name,
        blockNumber: block.number,
        gasLimit: block.gasLimit.toString(),
        timestamp: block.timestamp
      };
    } catch (error) {
      console.error('Failed to get network info:', error);
      throw error;
    }
  }
}

module.exports = new BlockchainService();
