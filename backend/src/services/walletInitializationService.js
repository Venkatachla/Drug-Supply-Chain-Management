/**
 * Wallet Initialization Service
 * Handles automatic wallet creation and METMAK token initialization for new users
 */

const { ethers } = require('ethers');
const crypto = require('crypto');

const INITIAL_BALANCE_RUPEES = 100; // ₹100 equivalent in METMAK

class WalletInitializationService {
  constructor(provider, tokenContract, treasuryAccount) {
    this.provider = provider;
    this.tokenContract = tokenContract;
    this.treasuryAccount = treasuryAccount;
    this.walletRegistry = new Map();
  }

  /**
   * Create new wallet for user on registration
   * @param {string} userId - User ID from database
   * @param {string} email - User email
   * @returns {Object} Wallet credentials
   */
  async createUserWallet(userId, email) {
    try {
      // Generate new random wallet
      const mnemonic = ethers.utils.entropyToMnemonic(crypto.randomBytes(16));
      const hdNode = ethers.utils.HDNode.fromMnemonic(mnemonic);
      const wallet = new ethers.Wallet(hdNode.privateKey, this.provider);

      // Store wallet credentials securely
      const walletData = {
        userId,
        email,
        address: wallet.address,
        publicKey: wallet.publicKey,
        mnemonic, // Should be encrypted in production
        privateKey: wallet.privateKey, // Should be encrypted in production
        createdAt: new Date(),
        isActive: true,
        balance: '0'
      };

      // Register wallet in memory (replace with DB in production)
      this.walletRegistry.set(wallet.address, walletData);

      return {
        success: true,
        walletAddress: wallet.address,
        message: 'Wallet created successfully'
      };

    } catch (error) {
      console.error('Wallet creation error:', error);
      throw new Error(`Failed to create wallet: ${error.message}`);
    }
  }

  /**
   * Initialize user wallet with ₹100 METMAK equivalent
   * @param {string} walletAddress - User's wallet address
   * @returns {Object} Transaction result
   */
  async initializeWalletBalance(walletAddress) {
    try {
      // Convert ₹100 to METMAK tokens
      // Assuming 1 METMAK = ₹1 (configurable)
      const tokensToMint = INITIAL_BALANCE_RUPEES;
      const mintAmount = ethers.utils.parseEther(tokensToMint.toString());

      // Call token contract to mint tokens
      const tx = await this.tokenContract.mint(walletAddress, mintAmount);
      const receipt = await tx.wait();

      // Update wallet balance in registry
      const walletData = this.walletRegistry.get(walletAddress);
      if (walletData) {
        walletData.balance = ethers.utils.formatEther(mintAmount);
        walletData.initializedAt = new Date();
      }

      return {
        success: true,
        walletAddress,
        initialBalance: INITIAL_BALANCE_RUPEES,
        currency: 'METMAK',
        rupeeEquivalent: '₹100',
        txHash: receipt.transactionHash,
        blockNumber: receipt.blockNumber
      };

    } catch (error) {
      console.error('Wallet initialization error:', error);
      throw new Error(`Failed to initialize wallet: ${error.message}`);
    }
  }

  /**
   * Link existing MetaMask wallet to user account
   * @param {string} userId - User ID
   * @param {string} walletAddress - MetaMask wallet address
   * @param {string} signature - Signed message from MetaMask
   * @returns {Object} Link result
   */
  async linkMetaMaskWallet(userId, walletAddress, signature) {
    try {
      // Verify signature
      const message = `Link wallet to account: ${userId}`;
      const messageHash = ethers.utils.hashMessage(message);
      const recoveredAddress = ethers.utils.recoverAddress(messageHash, signature);

      if (recoveredAddress.toLowerCase() !== walletAddress.toLowerCase()) {
        throw new Error('Signature verification failed');
      }

      // Register wallet
      const walletData = {
        userId,
        address: walletAddress,
        isMetaMask: true,
        linkedAt: new Date(),
        isActive: true,
        balance: '0'
      };

      this.walletRegistry.set(walletAddress, walletData);

      // Initialize balance
      await this.initializeWalletBalance(walletAddress);

      return {
        success: true,
        walletAddress,
        message: 'MetaMask wallet linked and initialized'
      };

    } catch (error) {
      console.error('MetaMask linking error:', error);
      throw new Error(`Failed to link MetaMask wallet: ${error.message}`);
    }
  }

  /**
   * Get wallet details for user
   * @param {string} walletAddress - Wallet address
   * @returns {Object} Wallet details
   */
  async getWalletDetails(walletAddress) {
    try {
      const walletData = this.walletRegistry.get(walletAddress);
      if (!walletData) {
        throw new Error('Wallet not found');
      }

      // Get current balance from blockchain
      const balance = await this.tokenContract.balanceOf(walletAddress);

      return {
        ...walletData,
        currentBalance: ethers.utils.formatEther(balance),
        isInitialized: walletData.balance !== '0'
      };

    } catch (error) {
      console.error('Error fetching wallet details:', error);
      throw error;
    }
  }

  /**
   * Verify wallet balance is sufficient
   * @param {string} walletAddress - Wallet address
   * @param {number} requiredAmount - Required amount in METMAK
   * @returns {boolean} Has sufficient balance
   */
  async hasInitialBalance(walletAddress) {
    try {
      const balance = await this.tokenContract.balanceOf(walletAddress);
      const formattedBalance = parseFloat(ethers.utils.formatEther(balance));
      return formattedBalance >= INITIAL_BALANCE_RUPEES;
    } catch (error) {
      console.error('Error checking balance:', error);
      return false;
    }
  }

  /**
   * Get all wallets (admin function)
   * @returns {Array} All registered wallets
   */
  getAllWallets() {
    return Array.from(this.walletRegistry.values());
  }

  /**
   * Deactivate wallet
   * @param {string} walletAddress - Wallet to deactivate
   * @returns {boolean} Success
   */
  deactivateWallet(walletAddress) {
    const wallet = this.walletRegistry.get(walletAddress);
    if (wallet) {
      wallet.isActive = false;
      wallet.deactivatedAt = new Date();
      return true;
    }
    return false;
  }
}

module.exports = WalletInitializationService;
