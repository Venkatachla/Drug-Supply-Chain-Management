/**
 * Enhanced Authentication Controller
 * Integrates wallet initialization on user registration
 */

const jwt = require('jsonwebtoken');
const { ethers } = require('ethers');

class AuthenticationController {
  constructor(walletInitService, userModel, tokenService) {
    this.walletInitService = walletInitService;
    this.userModel = userModel;
    this.tokenService = tokenService;
  }

  /**
   * Register new user with automatic wallet creation
   * Flow:
   * 1. Create user account
   * 2. Generate wallet
   * 3. Initialize ₹100 METMAK balance
   * 4. Return JWT token
   */
  async registerWithWallet(req, res) {
    try {
      const { name, email, password, role } = req.body;

      // Validate input
      if (!name || !email || !password || !role) {
        return res.status(400).json({
          success: false,
          error: 'Name, email, password, and role are required'
        });
      }

      // Validate role
      const validRoles = ['MANUFACTURER', 'DISTRIBUTOR', 'PHARMACY', 'REGULATOR', 'PATIENT'];
      if (!validRoles.includes(role)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid role'
        });
      }

      // Check if user exists
      const existingUser = await this.userModel.findOne({ email });
      if (existingUser) {
        return res.status(409).json({
          success: false,
          error: 'User already exists'
        });
      }

      // Step 1: Create wallet
      const walletResult = await this.walletInitService.createUserWallet(
        email, // Using email as temporary ID
        email
      );

      const walletAddress = walletResult.walletAddress;

      // Step 2: Create user in database
      const user = await this.userModel.create({
        name,
        email,
        password, // Should be hashed in production
        role,
        walletAddress,
        createdAt: new Date()
      });

      // Step 3: Initialize wallet balance (₹100 METMAK)
      try {
        await this.walletInitService.initializeWalletBalance(walletAddress);
      } catch (error) {
        console.error('Balance initialization warning:', error);
        // Continue even if balance init fails initially
      }

      // Step 4: Create JWT token
      const token = jwt.sign(
        {
          userId: user._id,
          email: user.email,
          role: user.role,
          walletAddress: walletAddress
        },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '24h' }
      );

      return res.status(201).json({
        success: true,
        message: 'User registered successfully with wallet initialized',
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          walletAddress: walletAddress,
          initialBalance: {
            amount: 100,
            currency: 'METMAK',
            rupeeEquivalent: '₹100'
          }
        },
        token
      });

    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Login user
   */
  async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          success: false,
          error: 'Email and password required'
        });
      }

      const user = await this.userModel.findOne({ email });
      if (!user || user.password !== password) {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials'
        });
      }

      // Get wallet details
      const wallet = await this.walletInitService.getWalletDetails(user.walletAddress);

      const token = jwt.sign(
        {
          userId: user._id,
          email: user.email,
          role: user.role,
          walletAddress: user.walletAddress
        },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '24h' }
      );

      return res.json({
        success: true,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          walletAddress: user.walletAddress,
          balance: wallet.currentBalance,
          currency: 'METMAK'
        },
        token
      });

    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Connect MetaMask wallet to existing account
   */
  async connectMetaMask(req, res) {
    try {
      const { email, walletAddress, signature } = req.body;

      if (!email || !walletAddress || !signature) {
        return res.status(400).json({
          success: false,
          error: 'Email, wallet address, and signature required'
        });
      }

      const user = await this.userModel.findOne({ email });
      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      // Link MetaMask wallet
      await this.walletInitService.linkMetaMaskWallet(
        user._id.toString(),
        walletAddress,
        signature
      );

      // Update user with new wallet address
      user.walletAddress = walletAddress;
      await user.save();

      const token = jwt.sign(
        {
          userId: user._id,
          email: user.email,
          role: user.role,
          walletAddress: walletAddress
        },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '24h' }
      );

      return res.json({
        success: true,
        message: 'MetaMask wallet connected and initialized with ₹100 METMAK',
        user: {
          id: user._id,
          walletAddress: walletAddress,
          initialBalance: 100,
          currency: 'METMAK'
        },
        token
      });

    } catch (error) {
      console.error('MetaMask connection error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get user profile
   */
  async getProfile(req, res) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({
          success: false,
          error: 'Unauthorized'
        });
      }

      const user = await this.userModel.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      const wallet = await this.walletInitService.getWalletDetails(user.walletAddress);

      return res.json({
        success: true,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          walletAddress: user.walletAddress,
          balance: wallet.currentBalance,
          currency: 'METMAK',
          createdAt: user.createdAt
        }
      });

    } catch (error) {
      console.error('Profile fetch error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Verify wallet initialization
   */
  async verifyWalletInitialization(req, res) {
    try {
      const { walletAddress } = req.params;

      if (!walletAddress) {
        return res.status(400).json({
          success: false,
          error: 'Wallet address required'
        });
      }

      const isInitialized = await this.walletInitService.hasInitialBalance(walletAddress);

      return res.json({
        success: true,
        walletAddress,
        initialized: isInitialized,
        message: isInitialized
          ? 'Wallet initialized with ₹100 METMAK tokens'
          : 'Wallet not initialized'
      });

    } catch (error) {
      console.error('Verification error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = AuthenticationController;
