/**
 * Wallet Controller
 * Handle all wallet-related API endpoints
 */

class WalletController {
  constructor(walletInitService, tokenService) {
    this.walletInitService = walletInitService;
    this.tokenService = tokenService;
  }

  /**
   * Create wallet for new user during registration
   */
  async createWallet(req, res) {
    try {
      const { userId, email } = req.body;

      if (!userId || !email) {
        return res.status(400).json({
          success: false,
          error: 'User ID and email required'
        });
      }

      const result = await this.walletInitService.createUserWallet(userId, email);

      res.status(201).json({
        success: true,
        wallet: {
          address: result.walletAddress,
          created: true,
          message: 'Wallet created. Initializing balance...'
        }
      });

    } catch (error) {
      console.error('Wallet creation error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Initialize wallet with ₹100 METMAK
   */
  async initializeBalance(req, res) {
    try {
      const { walletAddress } = req.body;

      if (!walletAddress) {
        return res.status(400).json({
          success: false,
          error: 'Wallet address required'
        });
      }

      const result = await this.walletInitService.initializeWalletBalance(walletAddress);

      res.json({
        success: true,
        initialization: result
      });

    } catch (error) {
      console.error('Wallet initialization error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get wallet details
   */
  async getWalletDetails(req, res) {
    try {
      const { walletAddress } = req.params;

      if (!walletAddress) {
        return res.status(400).json({
          success: false,
          error: 'Wallet address required'
        });
      }

      const wallet = await this.walletInitService.getWalletDetails(walletAddress);

      res.json({
        success: true,
        wallet
      });

    } catch (error) {
      console.error('Error fetching wallet:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Link MetaMask wallet
   */
  async linkMetaMaskWallet(req, res) {
    try {
      const { userId, walletAddress, signature } = req.body;

      if (!userId || !walletAddress || !signature) {
        return res.status(400).json({
          success: false,
          error: 'User ID, wallet address, and signature required'
        });
      }

      const result = await this.walletInitService.linkMetaMaskWallet(
        userId,
        walletAddress,
        signature
      );

      res.json({
        success: true,
        result
      });

    } catch (error) {
      console.error('MetaMask linking error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Check wallet balance
   */
  async checkBalance(req, res) {
    try {
      const { walletAddress } = req.params;

      if (!walletAddress) {
        return res.status(400).json({
          success: false,
          error: 'Wallet address required'
        });
      }

      const wallet = await this.walletInitService.getWalletDetails(walletAddress);

      res.json({
        success: true,
        balance: {
          address: walletAddress,
          amount: wallet.currentBalance,
          currency: 'METMAK',
          initialized: wallet.isInitialized
        }
      });

    } catch (error) {
      console.error('Error checking balance:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Verify initial balance
   */
  async verifyInitialBalance(req, res) {
    try {
      const { walletAddress } = req.params;

      if (!walletAddress) {
        return res.status(400).json({
          success: false,
          error: 'Wallet address required'
        });
      }

      const hasBalance = await this.walletInitService.hasInitialBalance(walletAddress);

      res.json({
        success: true,
        verified: hasBalance,
        message: hasBalance 
          ? 'Wallet initialized with ₹100 METMAK'
          : 'Wallet not properly initialized'
      });

    } catch (error) {
      console.error('Verification error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  /**
   * Get multiple wallet details (admin)
   */
  async getAllWallets(req, res) {
    try {
      // Check if user is admin (would check JWT in production)
      const wallets = this.walletInitService.getAllWallets();

      res.json({
        success: true,
        count: wallets.length,
        wallets
      });

    } catch (error) {
      console.error('Error fetching wallets:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = WalletController;
