// MetaMask Web3 Integration for Drug Supply Chain
import { ethers } from 'ethers';

/**
 * METAMASK INTEGRATION GUIDE
 * ===========================
 * 
 * HOW TO GET YOUR WALLET ID (ACCOUNT ADDRESS) IN METAMASK:
 * 1. Open MetaMask extension in your browser
 * 2. Look at the top - you'll see "Account 1" or similar
 * 3. Click on the account name/number
 * 4. Click "Copy address to clipboard"
 * 5. You now have your Wallet ID: 0x... (42 characters starting with 0x)
 * 
 * WALLET ID FORMATS:
 * - Checksum Address: 0x742d35Cc6634C0534678b1b47Fd80360256E4E2F (mixed case)
 * - Lowercase: 0x742d35cc6634c0534678b1b47fd80360256e4e2f
 * - Display Format: 0x742d...4E2F (truncated for UI)
 */

class MetaMaskProvider {
  constructor() {
    this.provider = null;
    this.signer = null;
    this.account = null;
    this.chainId = null;
    this.isConnected = false;
  }

  /**
   * Initialize MetaMask connection
   * Returns the user's wallet address on success
   */
  async init() {
    if (!window.ethereum) {
      throw new Error('MetaMask is not installed! Please install MetaMask extension.');
    }

    try {
      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      this.account = accounts[0];
      this.provider = new ethers.providers.Web3Provider(window.ethereum);
      this.signer = this.provider.getSigner();

      // Get chain ID
      const network = await this.provider.getNetwork();
      this.chainId = network.chainId;
      this.isConnected = true;

      console.log('✅ MetaMask Connected!');
      console.log('📍 Wallet ID:', this.account);
      console.log('🔗 Chain ID:', this.chainId);

      return this.account;
    } catch (error) {
      console.error('❌ MetaMask connection failed:', error);
      throw error;
    }
  }

  /**
   * Get the current account (Wallet ID)
   */
  getAccount() {
    return this.account;
  }

  /**
   * Switch to a specific network (chain)
   * Supported networks:
   * - Ethereum Mainnet: 1
   * - Sepolia Testnet: 11155111
   * - Goerli Testnet: 5
   * - Polygon Mainnet: 137
   * - Mumbai Testnet: 80001
   */
  async switchNetwork(chainId) {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0x' + chainId.toString(16) }],
      });

      this.chainId = chainId;
      console.log('✅ Switched to chain:', chainId);
      return true;
    } catch (error) {
      if (error.code === 4902) {
        console.log('Chain not added. Adding network...');
        return this.addNetwork(chainId);
      }
      throw error;
    }
  }

  /**
   * Add a custom network to MetaMask
   */
  async addNetwork(chainId, name, rpcUrl, blockExplorerUrl) {
    try {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [
          {
            chainId: '0x' + chainId.toString(16),
            chainName: name,
            rpcUrls: [rpcUrl],
            blockExplorerUrls: [blockExplorerUrl],
            nativeCurrency: {
              name: 'Ethereum',
              symbol: 'ETH',
              decimals: 18,
            },
          },
        ],
      });

      return true;
    } catch (error) {
      console.error('❌ Failed to add network:', error);
      throw error;
    }
  }

  /**
   * Send a transaction via MetaMask
   */
  async sendTransaction(to, value, data = '') {
    try {
      const tx = await this.signer.sendTransaction({
        to,
        value: ethers.utils.parseEther(value.toString()),
        data,
      });

      console.log('📤 Transaction sent:', tx.hash);
      const receipt = await tx.wait();
      console.log('✅ Transaction confirmed:', receipt);

      return {
        hash: tx.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString(),
      };
    } catch (error) {
      console.error('❌ Transaction failed:', error);
      throw error;
    }
  }

  /**
   * Call a smart contract function
   */
  async callContract(contractAddress, contractABI, functionName, args = []) {
    try {
      const contract = new ethers.Contract(contractAddress, contractABI, this.signer);
      const result = await contract[functionName](...args);
      return result;
    } catch (error) {
      console.error('❌ Contract call failed:', error);
      throw error;
    }
  }

  /**
   * Get wallet balance
   */
  async getBalance() {
    try {
      const balance = await this.provider.getBalance(this.account);
      return ethers.utils.formatEther(balance);
    } catch (error) {
      console.error('❌ Failed to get balance:', error);
      throw error;
    }
  }

  /**
   * Listen for account changes
   */
  onAccountChange(callback) {
    if (!window.ethereum) return;

    window.ethereum.on('accountsChanged', (accounts) => {
      this.account = accounts[0] || null;
      console.log('🔄 Account changed:', this.account);
      callback(this.account);
    });
  }

  /**
   * Listen for chain/network changes
   */
  onChainChange(callback) {
    if (!window.ethereum) return;

    window.ethereum.on('chainChanged', (chainId) => {
      this.chainId = parseInt(chainId, 16);
      console.log('🔄 Chain changed:', this.chainId);
      callback(this.chainId);
    });
  }

  /**
   * Disconnect (note: MetaMask doesn't truly disconnect, just clears local state)
   */
  disconnect() {
    this.provider = null;
    this.signer = null;
    this.account = null;
    this.chainId = null;
    this.isConnected = false;
    console.log('🔌 MetaMask disconnected locally');
  }

  /**
   * Get network information
   */
  async getNetworkInfo() {
    try {
      const network = await this.provider.getNetwork();
      return {
        name: network.name,
        chainId: network.chainId,
      };
    } catch (error) {
      console.error('❌ Failed to get network info:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const metaMaskProvider = new MetaMaskProvider();
