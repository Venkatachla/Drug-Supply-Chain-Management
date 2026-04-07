/**
 * Token Controller
 * Handles all token-related HTTP requests
 */

class TokenController {
  
  constructor(tokenService, blockchainService) {
    this.tokenService = tokenService;
    this.blockchainService = blockchainService;
  }

  /**
   * Get wallet balance
   */
  async getBalance(req, res) {
    try {
      const { walletAddress } = req.params;

      if (!walletAddress) {
        return res.status(400).json({ error: 'Wallet address required' });
      }

      const balance = await this.tokenService.getBalance(walletAddress);

      res.json({
        success: true,
        walletAddress,
        balance,
        currency: 'METMK'
      });

    } catch (error) {
      console.error('Error getting balance:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Transfer tokens
   */
  async transferTokens(req, res) {
    try {
      const { fromAddress, toAddress, amount, reason } = req.body;

      if (!fromAddress || !toAddress || !amount) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      // Calculate fee
      const feeInfo = await this.tokenService.calculateFee(amount);

      const result = await this.tokenService.transferTokens(
        fromAddress,
        toAddress,
        amount,
        reason
      );

      res.json({
        success: true,
        transaction: result,
        fee: feeInfo
      });

    } catch (error) {
      console.error('Transfer error:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Reward user for verification
   */
  async rewardForVerification(req, res) {
    try {
      const { userAddress, rewardType } = req.body;

      if (!userAddress || !rewardType) {
        return res.status(400).json({ error: 'User address and reward type required' });
      }

      const result = await this.tokenService.rewardForVerification(userAddress, rewardType);

      res.json({
        success: true,
        reward: result
      });

    } catch (error) {
      console.error('Reward error:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Calculate transaction fee
   */
  async calculateFee(req, res) {
    try {
      const { amount } = req.query;

      if (!amount) {
        return res.status(400).json({ error: 'Amount required' });
      }

      const feeInfo = await this.tokenService.calculateFee(amount);

      res.json({
        success: true,
        feeInfo
      });

    } catch (error) {
      console.error('Fee calculation error:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Get token economics
   */
  async getTokenEconomics(req, res) {
    try {
      const economics = await this.tokenService.getTokenEconomics();

      res.json({
        success: true,
        economics
      });

    } catch (error) {
      console.error('Error getting token economics:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Get transaction history
   */
  async getTransactionHistory(req, res) {
    try {
      const { walletAddress } = req.params;
      const { limit } = req.query;

      if (!walletAddress) {
        return res.status(400).json({ error: 'Wallet address required' });
      }

      const history = await this.tokenService.getTransactionHistory(
        walletAddress,
        limit || 50
      );

      res.json({
        success: true,
        walletAddress,
        transactions: history,
        count: history.length
      });

    } catch (error) {
      console.error('Error fetching transaction history:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Calculate staking rewards
   */
  async calculateStakingRewards(req, res) {
    try {
      const { stakedAmount, stakingPeriodDays, apy } = req.body;

      if (!stakedAmount || !stakingPeriodDays) {
        return res.status(400).json({ error: 'Staked amount and period required' });
      }

      const rewards = this.tokenService.calculatesStakingRewards(
        stakedAmount,
        stakingPeriodDays,
        apy || 12
      );

      res.json({
        success: true,
        rewards
      });

    } catch (error) {
      console.error('Staking calculation error:', error);
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = TokenController;
