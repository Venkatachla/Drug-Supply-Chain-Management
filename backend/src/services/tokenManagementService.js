/**
 * Token Management Service
 * Handles METMAK token transactions, balances, and economics
 */

const { ethers } = require('ethers');

class TokenManagementService {
  
  constructor(tokenContract, provider, signer) {
    this.contract = tokenContract;
    this.provider = provider;
    this.signer = signer;
  }

  /**
   * Transfer tokens between users
   */
  async transferTokens(fromAddress, toAddress, amount, reason = '') {
    try {
      // Calculate fee
      const fee = await this.contract.balanceWithFee(ethers.utils.parseEther(amount.toString()));
      
      // Transfer tokens
      const tx = await this.contract.transferFrom(
        fromAddress,
        toAddress,
        ethers.utils.parseEther(amount.toString())
      );

      const receipt = await tx.wait();

      return {
        success: true,
        txHash: receipt.transactionHash,
        from: fromAddress,
        to: toAddress,
        amount: amount,
        fee: ethers.utils.formatEther(fee),
        blockNumber: receipt.blockNumber,
        reason: reason
      };

    } catch (error) {
      console.error('Token transfer error:', error);
      throw error;
    }
  }

  /**
   * Get wallet balance
   */
  async getBalance(walletAddress) {
    try {
      const balance = await this.contract.balanceOf(walletAddress);
      return ethers.utils.formatEther(balance);
    } catch (error) {
      console.error('Error fetching balance:', error);
      throw error;
    }
  }

  /**
   * Calculate transaction fee
   */
  async calculateFee(amount) {
    try {
      const feePercentage = await this.contract.transactionFeePercentage();
      const fee = (parseFloat(amount) * parseFloat(feePercentage)) / 100;
      return {
        amount: amount,
        feePercentage: feePercentage.toString(),
        fee: fee.toFixed(2),
        net: (parseFloat(amount) - fee).toFixed(2)
      };
    } catch (error) {
      console.error('Error calculating fee:', error);
      throw error;
    }
  }

  /**
   * Reward user for verification
   */
  async rewardForVerification(userAddress, rewardType) {
    try {
      const rewards = {
        'quality_check': 2.0,     // 2 METMK
        'temperature_log': 1.0,   // 1 METMK
        'expiry_validation': 0.5, // 0.5 METMAK
        'full_batch_verification': 5.0,
        'compliance_review': 10.0,
        'successful_transfer': 0.1
      };

      const rewardAmount = rewards[rewardType] || 0;

      if (rewardAmount === 0) {
        throw new Error(`Unknown reward type: ${rewardType}`);
      }

      // Mint reward tokens
      const tx = await this.contract.mint(
        userAddress,
        ethers.utils.parseEther(rewardAmount.toString())
      );

      const receipt = await tx.wait();

      return {
        success: true,
        userAddress,
        rewardType,
        rewardAmount,
        txHash: receipt.transactionHash,
        timestamp: new Date()
      };

    } catch (error) {
      console.error('Reward error:', error);
      throw error;
    }
  }

  /**
   * Apply penalty for fraud
   */
  async applyPenalty(userAddress, penaltyAmount, reason) {
    try {
      const balance = await this.getBalance(userAddress);
      
      if (parseFloat(balance) < penaltyAmount) {
        throw new Error('Insufficient balance for penalty');
      }

      // Burn tokens as penalty
      const tx = await this.contract.burn(
        ethers.utils.parseEther(penaltyAmount.toString())
      );

      const receipt = await tx.wait();

      return {
        success: true,
        userAddress,
        penaltyAmount,
        reason,
        txHash: receipt.transactionHash,
        timestamp: new Date()
      };

    } catch (error) {
      console.error('Penalty error:', error);
      throw error;
    }
  }

  /**
   * Get transaction history
   */
  async getTransactionHistory(userAddress, limit = 50) {
    try {
      // Query events from contract
      const filter = this.contract.filters.Transfer(userAddress, null);
      const events = await this.provider.getLogs({
        address: this.contract.address,
        topics: filter.topics,
        fromBlock: 'earliest',
        toBlock: 'latest'
      });

      // Parse and return events
      const transactions = events.slice(-limit).map(event => {
        const parsed = this.contract.interface.parseLog(event);
        return {
          from: parsed.args.from,
          to: parsed.args.to,
          amount: ethers.utils.formatEther(parsed.args.value),
          blockNumber: event.blockNumber,
          transactionHash: event.transactionHash
        };
      });

      return transactions;

    } catch (error) {
      console.error('Error fetching transaction history:', error);
      return [];
    }
  }

  /**
   * Calculate staking rewards
   */
  calculatesStakingRewards(stakedAmount, stakingPeriodDays, apy = 12) {
    // Simple APY calculation
    const dailyRate = apy / 365;
    const reward = (stakedAmount * dailyRate * stakingPeriodDays) / 100;
    
    return {
      stakedAmount,
      stakingPeriodDays,
      apy: `${apy}%`,
      estimatedReward: reward.toFixed(2),
      totalReturn: (stakedAmount + reward).toFixed(2)
    };
  }

  /**
   * Get token economics summary
   */
  async getTokenEconomics() {
    try {
      const totalSupply = await this.contract.totalSupply();
      const feePercentage = await this.contract.transactionFeePercentage();

      return {
        totalSupply: ethers.utils.formatEther(totalSupply),
        symbol: 'METMK',
        decimals: 18,
        transactionFeePercentage: feePercentage.toString(),
        transferMechanism: 'ERC-20',
        burnMechanism: 'User penalties',
        rewardMechanism: 'Verification incentives',
        stakingEnabled: true,
        governanceEnabled: true
      };

    } catch (error) {
      console.error('Error fetching token economics:', error);
      throw error;
    }
  }

  /**
   * Create escrow transaction
   */
  async createEscrow(seller, buyer, amount, batchId) {
    try {
      // In production, this would use a proper escrow contract
      // For now, we'll track it in the database

      const escrowId = `ESCROW_${Date.now()}`;

      return {
        escrowId,
        seller,
        buyer,
        amount,
        batchId,
        status: 'PENDING',
        createdAt: new Date(),
        releaseCondition: 'BATCH_VERIFICATION'
      };

    } catch (error) {
      console.error('Escrow creation error:', error);
      throw error;
    }
  }

  /**
   * Release escrow funds
   */
  async releaseEscrow(escrowId, recipient) {
    try {
      // Release escrowed tokens to recipient
      // This would integrate with escrow contract in production

      return {
        success: true,
        escrowId,
        recipient,
        status: 'RELEASED',
        timestamp: new Date()
      };

    } catch (error) {
      console.error('Escrow release error:', error);
      throw error;
    }
  }

  /**
   * Calculate token price impact
   */
  calculatePriceImpact(userBalance, transactionAmount) {
    // Simple price impact calculation
    // In production, would use market data
    
    const impact = (transactionAmount / (userBalance + transactionAmount)) * 100;
    
    return {
      userBalance,
      transactionAmount,
      impactPercentage: impact.toFixed(4),
      estimatedPriceChange: impact > 1 ? 'HIGH' : impact > 0.1 ? 'MEDIUM' : 'LOW'
    };
  }

  /**
   * Batch mint operation
   */
  async batchMint(recipients) {
    try {
      const addresses = recipients.map(r => r.address);
      const amounts = recipients.map(r => ethers.utils.parseEther(r.amount.toString()));

      const tx = await this.contract.batchMint(addresses, amounts);
      const receipt = await tx.wait();

      return {
        success: true,
        transactionHash: receipt.transactionHash,
        recipientCount: recipients.length,
        totalAmount: recipients.reduce((sum, r) => sum + r.amount, 0),
        blockNumber: receipt.blockNumber
      };

    } catch (error) {
      console.error('Batch mint error:', error);
      throw error;
    }
  }
}

module.exports = TokenManagementService;
