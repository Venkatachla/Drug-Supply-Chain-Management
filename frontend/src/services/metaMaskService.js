/**
 * MetaMask Wallet Integration Service
 * Frontend JavaScript for browser-based wallet interactions
 * Use this in your React frontend components
 */

class MetaMaskService {
  constructor() {
    this.provider = null;
    this.signer = null;
    this.account = null;
    this.contract = null;
    this.contractAddress = process.env.REACT_APP_CONTRACT_ADDRESS;
    this.contractABI = null;
  }

  /**
   * Check if MetaMask is installed
   */
  async isMetaMaskInstalled() {
    if (typeof window === 'undefined') return false;
    return typeof window.ethereum !== 'undefined';
  }

  /**
   * Connect to MetaMask wallet
   */
  async connectWallet() {
    try {
      if (!window.ethereum) {
        throw new Error('MetaMask not installed. Please install MetaMask extension');
      }

      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      });

      this.account = accounts[0];
      console.log('✓ Connected to MetaMask:', this.account);

      // Setup provider
      this.provider = new ethers.BrowserProvider(window.ethereum);
      this.signer = await this.provider.getSigner();

      return {
        success: true,
        account: this.account,
        status: 'connected'
      };
    } catch (error) {
      console.error('Failed to connect wallet:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Disconnect MetaMask
   */
  disconnectWallet() {
    this.account = null;
    this.provider = null;
    this.signer = null;
    this.contract = null;
    console.log('✓ Wallet disconnected');
  }

  /**
   * Get connected account
   */
  getConnectedAccount() {
    return this.account;
  }

  /**
   * Switch network to specified chain
   * @param {number} chainId - Chain ID (e.g., 1 for mainnet, 11155111 for Sepolia)
   */
  async switchNetwork(chainId) {
    try {
      const chainIdHex = '0x' + chainId.toString(16);

      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: chainIdHex }]
      });

      console.log('✓ Switched to chain:', chainId);
      return { success: true };
    } catch (error) {
      if (error.code === 4902) {
        console.warn('Chain not found. Add chain via addNetwork()');
      }
      console.error('Failed to switch network:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Add custom network (e.g., Polygon)
   * @param {object} networkParams - Network configuration
   */
  async addNetwork(networkParams) {
    try {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [networkParams]
      });

      console.log('✓ Network added:', networkParams.chainName);
      return { success: true };
    } catch (error) {
      console.error('Failed to add network:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get account balance in ETH
   */
  async getBalance() {
    try {
      const balance = await this.provider.getBalance(this.account);
      const balanceEth = ethers.formatEther(balance);
      return {
        success: true,
        balance: balanceEth,
        unit: 'ETH'
      };
    } catch (error) {
      console.error('Failed to get balance:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Sign a message
   * @param {string} message - Message to sign
   */
  async signMessage(message) {
    try {
      const signature = await this.signer.signMessage(message);
      return {
        success: true,
        signature: signature,
        message: message
      };
    } catch (error) {
      console.error('Failed to sign message:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send native ETH transaction
   * @param {string} toAddress - Recipient address
   * @param {string} amountEth - Amount in ETH
   */
  async sendEthTransaction(toAddress, amountEth) {
    try {
      const tx = await this.signer.sendTransaction({
        to: toAddress,
        value: ethers.parseEther(amountEth)
      });

      console.log('✓ Transaction sent:', tx.hash);

      const receipt = await tx.wait(1);
      return {
        success: true,
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        status: 'confirmed'
      };
    } catch (error) {
      console.error('Failed to send transaction:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send contract transaction
   * @param {string} method - Contract method name
   * @param {array} params - Method parameters
   */
  async sendContractTransaction(method, params = []) {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized');
      }

      const tx = await this.contract[method](...params);
      console.log('✓ Contract transaction sent:', tx.hash);

      const receipt = await tx.wait(1);
      return {
        success: true,
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        status: 'confirmed'
      };
    } catch (error) {
      console.error('Failed to send contract transaction:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Call contract read method (no gas)
   * @param {string} method - Contract method name
   * @param {array} params - Method parameters
   */
  async callContractMethod(method, params = []) {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized');
      }

      const result = await this.contract[method](...params);
      return {
        success: true,
        result: result
      };
    } catch (error) {
      console.error('Failed to call contract method:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get transaction history for account
   * @param {number} limit - Number of transactions to fetch
   */
  async getTransactionHistory(limit = 10) {
    try {
      const blockNumber = await this.provider.getBlockNumber();
      const transactions = [];

      for (let i = 0; i < Math.min(limit, 100); i++) {
        const block = await this.provider.getBlock(blockNumber - i);
        if (!block) break;

        for (const txHash of block.transactions) {
          const tx = await this.provider.getTransaction(txHash);
          if (tx && (tx.from === this.account || tx.to === this.account)) {
            transactions.push({
              hash: tx.hash,
              from: tx.from,
              to: tx.to,
              value: ethers.formatEther(tx.value),
              gasPrice: ethers.formatUnits(tx.gasPrice, 'gwei'),
              blockNumber: tx.blockNumber
            });
          }

          if (transactions.length >= limit) break;
        }

        if (transactions.length >= limit) break;
      }

      return {
        success: true,
        transactions: transactions.slice(0, limit)
      };
    } catch (error) {
      console.error('Failed to get transaction history:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Estimate gas cost for transaction
   * @param {string} toAddress - Recipient address
   * @param {string} amountEth - Amount in ETH
   */
  async estimateGasEth(toAddress, amountEth) {
    try {
      const gasEstimate = await this.provider.estimateGas({
        from: this.account,
        to: toAddress,
        value: ethers.parseEther(amountEth)
      });

      const feeData = await this.provider.getFeeData();
      const gasCostEth = ethers.formatEther(gasEstimate * feeData.gasPrice);

      return {
        success: true,
        gasEstimate: gasEstimate.toString(),
        gasCostEth: gasCostEth
      };
    } catch (error) {
      console.error('Failed to estimate gas:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Listen for account changes
   */
  onAccountsChanged(callback) {
    window.ethereum?.on('accountsChanged', (accounts) => {
      this.account = accounts[0];
      callback(accounts[0]);
    });
  }

  /**
   * Listen for network changes
   */
  onChainChanged(callback) {
    window.ethereum?.on('chainChanged', (chainId) => {
      callback(parseInt(chainId, 16));
    });
  }

  /**
   * Remove listeners
   */
  removeListeners() {
    window.ethereum?.removeListener('accountsChanged', null);
    window.ethereum?.removeListener('chainChanged', null);
  }

  /**
   * Get current network
   */
  async getCurrentNetwork() {
    try {
      const network = await this.provider.getNetwork();
      return {
        success: true,
        chainId: network.chainId,
        name: network.name
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

// Export for browser use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = MetaMaskService;
}
