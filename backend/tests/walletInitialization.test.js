/**
 * Wallet Initialization Service - Unit Tests
 * Testing wallet creation and ₹100 METMAK initialization
 */

const { expect } = require('chai');
const { ethers } = require('hardhat');
const WalletInitializationService = require('../../../src/services/walletInitializationService');

describe('WalletInitializationService', function () {
  let walletService;
  let tokenContract;
  let provider;
  let signer;

  before(async () => {
    // Setup
    [signer] = await ethers.getSigners();
    provider = ethers.provider;

    // Deploy mock token contract
    const METMAK = await ethers.getContractFactory('METMAK_Enhanced');
    tokenContract = await METMAK.deploy(signer.address);
    await tokenContract.deployed();

    // Add signer as minter
    await tokenContract.addMinter(signer.address);

    // Initialize wallet service
    walletService = new WalletInitializationService(provider, tokenContract, signer.address);
  });

  describe('Wallet Creation', () => {
    it('should create a new wallet for user', async () => {
      const result = await walletService.createUserWallet('user123', 'user@example.com');

      expect(result.success).to.be.true;
      expect(result.walletAddress).to.match(/^0x[a-fA-F0-9]{40}$/);
      expect(result.walletAddress).to.have.lengthOf(42);
    });

    it('should create wallet with different email', async () => {
      const result = await walletService.createUserWallet('user456', 'newuser@example.com');

      expect(result.success).to.be.true;
      expect(result.walletAddress).to.match(/^0x[a-fA-F0-9]{40}$/);
    });

    it('should store wallet in registry', async () => {
      await walletService.createUserWallet('user789', 'registry@example.com');
      const allWallets = walletService.getAllWallets();

      expect(allWallets.length).to.be.greaterThan(0);
    });
  });

  describe('Wallet Balance Initialization', () => {
    it('should initialize wallet with 100 METMAK tokens', async () => {
      const walletResult = await walletService.createUserWallet('init_user', 'init@example.com');
      const walletAddress = walletResult.walletAddress;

      const initResult = await walletService.initializeWalletBalance(walletAddress);

      expect(initResult.success).to.be.true;
      expect(initResult.initialBalance).to.equal(100);
      expect(initResult.currency).to.equal('METMAK');
      expect(initResult.rupeeEquivalent).to.equal('₹100');
    });

    it('should update wallet balance on blockchain', async () => {
      const walletResult = await walletService.createUserWallet('blockchain_user', 'blockchain@example.com');
      const walletAddress = walletResult.walletAddress;

      await walletService.initializeWalletBalance(walletAddress);

      const balance = await tokenContract.balanceOf(walletAddress);
      const formattedBalance = ethers.utils.formatEther(balance);

      expect(parseFloat(formattedBalance)).to.equal(100);
    });

    it('should verify wallet has been initialized', async () => {
      const walletResult = await walletService.createUserWallet('verify_user', 'verify@example.com');
      const walletAddress = walletResult.walletAddress;

      await walletService.initializeWalletBalance(walletAddress);
      const isInitialized = await walletService.hasInitialBalance(walletAddress);

      expect(isInitialized).to.be.true;
    });
  });

  describe('Wallet Details Retrieval', () => {
    it('should retrieve wallet details', async () => {
      const walletResult = await walletService.createUserWallet('detail_user', 'detail@example.com');
      const walletAddress = walletResult.walletAddress;

      await walletService.initializeWalletBalance(walletAddress);
      const details = await walletService.getWalletDetails(walletAddress);

      expect(details).to.have.property('address', walletAddress);
      expect(details).to.have.property('currentBalance', '100.0');
      expect(details).to.have.property('isInitialized', true);
    });

    it('should throw error for non-existent wallet', async () => {
      try {
        await walletService.getWalletDetails('0x0000000000000000000000000000000000000000');
        expect.fail('Should have thrown error');
      } catch (error) {
        expect(error.message).to.include('not found');
      }
    });
  });

  describe('MetaMask Wallet Integration', () => {
    it('should link MetaMask wallet with signature', async () => {
      const message = 'Link wallet to account: test_user';
      const messageHash = ethers.utils.hashMessage(message);
      const signature = await signer.signMessage(message);

      const result = await walletService.linkMetaMaskWallet('test_user', signer.address, signature);

      expect(result.success).to.be.true;
    });

    it('should fail with invalid signature', async () => {
      const invalidSignature = '0x' + '0'.repeat(130);

      try {
        await walletService.linkMetaMaskWallet('test_user', signer.address, invalidSignature);
        expect.fail('Should have thrown error');
      } catch (error) {
        expect(error.message).to.include('Signature verification failed');
      }
    });
  });

  describe('Balance Verification', () => {
    it('should verify sufficient initial balance exists', async () => {
      const walletResult = await walletService.createUserWallet('sufficient_user', 'sufficient@example.com');
      const walletAddress = walletResult.walletAddress;

      await walletService.initializeWalletBalance(walletAddress);
      const hasSufficientBalance = await walletService.hasInitialBalance(walletAddress);

      expect(hasSufficientBalance).to.be.true;
    });

    it('should fail balance check for uninitialized wallet', async () => {
      const walletResult = await walletService.createUserWallet('uninitialized_user', 'uninitialized@example.com');
      const walletAddress = walletResult.walletAddress;

      // Don't initialize balance
      const hasSufficientBalance = await walletService.hasInitialBalance(walletAddress);

      expect(hasSufficientBalance).to.be.false;
    });
  });

  describe('Wallet Management', () => {
    it('should retrieve all wallets', async () => {
      await walletService.createUserWallet('all_wallets_user', 'allwallets@example.com');
      const allWallets = walletService.getAllWallets();

      expect(allWallets).to.be.an('array');
      expect(allWallets.length).to.be.greaterThan(0);
    });

    it('should deactivate wallet', async () => {
      const walletResult = await walletService.createUserWallet('deactivate_user', 'deactivate@example.com');
      const walletAddress = walletResult.walletAddress;

      const result = walletService.deactivateWallet(walletAddress);
      expect(result).to.be.true;

      const wallet = walletService.getAllWallets().find(w => w.address === walletAddress);
      expect(wallet.isActive).to.be.false;
    });
  });
});
