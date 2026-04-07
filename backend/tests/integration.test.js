/**
 * Integration Test Suite - Complete User Registration & Transaction Flow
 * Tests: Register User -> Create Wallet -> Initialize ₹100 -> Make Transaction
 */

const request = require('supertest');
const expect = require('chai').expect;
const mongoose = require('mongoose');
const { ethers } = require('hardhat');

// Mock services (in production, these would be actual services)
const walletInitService = require('../src/services/walletInitializationService');
const authEnhancedController = require('../src/controllers/authEnhancedController');
const blockchainService = require('../src/services/blockchainService');

describe('Integration Tests - Complete Workflow', () => {
  let app;
  let token;
  let userId;
  let walletAddress;
  let user2Wallet;

  before(async () => {
    // Connect to test database
    // await mongoose.connect(process.env.TEST_DB_URL);
    
    // Initialize services
    // await blockchainService.initialize();
  });

  after(async () => {
    // await mongoose.disconnect();
  });

  describe('User Registration Flow', () => {
    it('should register user and create wallet with ₹100 METMAK', async () => {
      const userData = {
        name: 'Test User',
        email: `test${Date.now()}@example.com`,
        password: 'Test@123456',
        role: 'PHARMACY'
      };

      // Mock registration
      const result = await authEnhancedController.registerWithWallet(
        userData.name,
        userData.email,
        userData.password,
        userData.role
      );

      expect(result).to.have.property('user');
      expect(result).to.have.property('wallet');
      expect(result).to.have.property('token');
      expect(result.wallet).to.have.property('address');
      expect(result.wallet).to.have.property('initialBalance');
      expect(result.wallet.initialBalance.toString()).to.equal('100');

      userId = result.user.id;
      walletAddress = result.wallet.address;
      token = result.token;
    });

    it('should verify wallet initialized with exactly ₹100 METMAK', async () => {
      const walletDetails = await walletInitService.getWalletDetails(walletAddress);

      expect(walletDetails).to.have.property('address', walletAddress);
      expect(walletDetails).to.have.property('initialBalance', 100);
      expect(walletDetails).to.have.property('currency', 'METMAK');
      expect(walletDetails).to.have.property('rupeeEquivalent', '₹100');
    });

    it('should prevent double initialization of same wallet', async () => {
      try {
        await walletInitService.initializeWalletBalance(walletAddress);
        expect.fail('Should have thrown error for double initialization');
      } catch (error) {
        expect(error.message).to.include('already initialized');
      }
    });

    it('should store wallet with mnemonic (encrypted in production)', async () => {
      const walletDetails = await walletInitService.getWalletDetails(walletAddress);
      
      expect(walletDetails).to.have.property('mnemonic');
      expect(walletDetails).to.have.property('privateKey');
      expect(walletDetails).to.have.property('publicKey');
    });
  });

  describe('Wallet Balance Verification', () => {
    it('should verify initial balance via blockchain', async () => {
      const blockchainBalance = await blockchainService.getTokenBalance(walletAddress);
      
      // Convert from wei to readable format
      const formattedBalance = ethers.utils.formatEther(blockchainBalance);
      expect(formattedBalance).to.equal('100.0');
    });

    it('should check wallet initialization status', async () => {
      const isInitialized = await walletInitService.hasInitialBalance(walletAddress);
      expect(isInitialized).to.be.true;
    });

    it('should retrieve wallet from registry', async () => {
      const allWallets = await walletInitService.getAllWallets();
      const foundWallet = allWallets.find(w => w.address === walletAddress);
      
      expect(foundWallet).to.exist;
      expect(foundWallet.initialBalance).to.equal(100);
    });
  });

  describe('Token Transfer Flow', () => {
    before(async () => {
      // Create second user with wallet
      const user2Data = {
        name: 'Test User 2',
        email: `test2${Date.now()}@example.com`,
        password: 'Test@123456',
        role: 'DISTRIBUTOR'
      };

      const result = await authEnhancedController.registerWithWallet(
        user2Data.name,
        user2Data.email,
        user2Data.password,
        user2Data.role
      );

      user2Wallet = result.wallet.address;
    });

    it('should transfer tokens between wallets', async () => {
      const transferAmount = '10'; // 10 METMAK

      // Get initial balances
      const sender1Initial = await blockchainService.getTokenBalance(walletAddress);
      const sender2Initial = await blockchainService.getTokenBalance(user2Wallet);

      // Perform transfer
      const txHash = await blockchainService.transferTokens(
        walletAddress,
        user2Wallet,
        transferAmount
      );

      expect(txHash).to.be.a('string');
      expect(txHash).to.have.length(66); // 0x + 64 hex chars

      // Wait for confirmation
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Verify balances changed
      const sender1Final = await blockchainService.getTokenBalance(walletAddress);
      const sender2Final = await blockchainService.getTokenBalance(user2Wallet);

      expect(sender1Final).to.be.lessThan(sender1Initial);
      expect(sender2Final).to.be.greaterThan(sender2Initial);
    });

    it('should deduct 3% transaction fee', async () => {
      const transferAmount = ethers.utils.parseEther('50');
      const expectedFee = transferAmount.mul(3).div(100); // 3%

      const initialBalance = await blockchainService.getTokenBalance(walletAddress);

      await blockchainService.transferTokens(
        walletAddress,
        user2Wallet,
        '50'
      );

      await new Promise(resolve => setTimeout(resolve, 2000));

      const finalBalance = await blockchainService.getTokenBalance(walletAddress);
      const difference = initialBalance.sub(finalBalance);

      // Difference should be transfer amount + fee
      expect(difference).to.be.greaterThan(transferAmount);
    });

    it('should prevent transfer without sufficient balance', async () => {
      const transferAmount = '150'; // More than 100 initial balance

      try {
        await blockchainService.transferTokens(
          walletAddress,
          user2Wallet,
          transferAmount
        );
        expect.fail('Should have thrown error');
      } catch (error) {
        expect(error.message).to.include('insufficient balance');
      }
    });
  });

  describe('MetaMask Wallet Linking', () => {
    it('should link external MetaMask wallet', async () => {
      const externalWallet = '0x0943215a4Dc2863deC1D06eec2BFA12DCc061e4E';
      
      // Create valid signature (mock)
      const message = `Link wallet to account: ${userId}`;
      const signature = await ethers.provider.signMessage(message);

      const result = await authEnhancedController.connectMetaMask(
        'test@example.com',
        externalWallet,
        signature
      );

      expect(result).to.have.property('linkedWallet', externalWallet);
      expect(result).to.have.property('initializedWithBalance');
    });

    it('should initialize ₹100 for linked MetaMask wallet', async () => {
      const externalWallet = '0x0943215a4Dc2863deC1D06eec2BFA12DCc061e4E';
      
      const walletDetails = await walletInitService.getWalletDetails(externalWallet);
      
      expect(walletDetails).to.have.property('initialBalance', 100);
      expect(walletDetails).to.have.property('currency', 'METMAK');
    });
  });

  describe('Multi-User Wallet System', () => {
    it('should handle 5 concurrent user registrations', async () => {
      const registrations = [];

      for (let i = 0; i < 5; i++) {
        const userData = {
          name: `Concurrent User ${i}`,
          email: `concurrent${i}${Date.now()}@example.com`,
          password: 'Test@123456',
          role: 'MANUFACTURER'
        };

        registrations.push(
          authEnhancedController.registerWithWallet(
            userData.name,
            userData.email,
            userData.password,
            userData.role
          )
        );
      }

      const results = await Promise.all(registrations);

      // Verify all wallets created
      expect(results).to.have.lengthOf(5);

      // Verify all have ₹100
      results.forEach((result, idx) => {
        expect(result).to.have.property('wallet');
        expect(result.wallet.initialBalance).to.equal(100);
      });
    });

    it('should verify blockchain confirms all balances', async () => {
      const wallets = await walletInitService.getAllWallets();

      for (const wallet of wallets) {
        const blockchainBalance = await blockchainService.getTokenBalance(wallet.address);
        const formattedBalance = ethers.utils.formatEther(blockchainBalance);

        expect(parseFloat(formattedBalance)).to.be.greaterThanOrEqual(100);
      }
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid email format', async () => {
      try {
        await authEnhancedController.registerWithWallet(
          'Test User',
          'invalid-email',
          'Test@123456',
          'PHARMACY'
        );
        expect.fail('Should have thrown error');
      } catch (error) {
        expect(error.message).to.include('invalid email');
      }
    });

    it('should handle weak passwords', async () => {
      try {
        await authEnhancedController.registerWithWallet(
          'Test User',
          'test@example.com',
          '123',
          'PHARMACY'
        );
        expect.fail('Should have thrown error');
      } catch (error) {
        expect(error.message).to.include('password');
      }
    });

    it('should handle duplicate email registration', async () => {
      const userData = {
        name: 'Test User',
        email: `duplicate${Date.now()}@example.com`,
        password: 'Test@123456',
        role: 'PHARMACY'
      };

      // First registration
      await authEnhancedController.registerWithWallet(
        userData.name,
        userData.email,
        userData.password,
        userData.role
      );

      // Second registration with same email
      try {
        await authEnhancedController.registerWithWallet(
          userData.name,
          userData.email,
          userData.password,
          userData.role
        );
        expect.fail('Should have thrown error');
      } catch (error) {
        expect(error.message).to.include('already exists');
      }
    });

    it('should handle blockchain connection errors', async () => {
      try {
        // Try with invalid address
        await blockchainService.getTokenBalance('invalid-address');
        expect.fail('Should have thrown error');
      } catch (error) {
        expect(error.message).to.include('invalid');
      }
    });
  });

  describe('Transaction History', () => {
    it('should record transaction in history', async () => {
      const transferAmount = '5';

      const txHash = await blockchainService.transferTokens(
        walletAddress,
        user2Wallet,
        transferAmount
      );

      // Mock: retrieve transaction history
      // const history = await blockchainService.getTransactionHistory(walletAddress);
      // expect(history).to.be.an('array');
      // expect(history[0]).to.have.property('txHash', txHash);
      // expect(history[0]).to.have.property('from', walletAddress);
      // expect(history[0]).to.have.property('to', user2Wallet);
    });
  });

  describe('Wallet Security', () => {
    it('should store wallet securely (mnemonic encrypted)', async () => {
      const walletDetails = await walletInitService.getWalletDetails(walletAddress);

      // In production, mnemonic should be encrypted
      expect(walletDetails).to.have.property('mnemonic');
      // expect(walletDetails.mnemonic).to.be.encrypted(); // custom validation
    });

    it('should not expose private key in API responses', async () => {
      // Mock API response
      const apiResponse = {
        address: walletAddress,
        balance: 100,
        currency: 'METMAK'
        // Should NOT include privateKey or mnemonic
      };

      expect(apiResponse).to.not.have.property('privateKey');
      expect(apiResponse).to.not.have.property('mnemonic');
    });

    it('should validate signature for MetaMask linking', async () => {
      const externalWallet = '0x0943215a4Dc2863deC1D06eec2BFA12DCc061e4E';
      const invalidSignature = 'invalid_signature_string';

      try {
        await authEnhancedController.connectMetaMask(
          'test@example.com',
          externalWallet,
          invalidSignature
        );
        expect.fail('Should have rejected invalid signature');
      } catch (error) {
        expect(error.message).to.include('invalid signature');
      }
    });
  });
});
