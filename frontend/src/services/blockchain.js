import { ethers } from 'ethers';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;
const NETWORK_ID = import.meta.env.VITE_NETWORK_ID || '11155111'; // Sepolia

// ABI - simplified version, use full ABI from contract artifact
const CONTRACT_ABI = [
  'function registerUser(string memory _name, string memory _email, uint8 _role) public',
  'function createDrugBatch(string memory _drugName, string memory _batchNumber, uint256 _expiryDate, uint256 _quantity, string memory _ipfsHash) public',
  'function transferDrugOwnership(uint256 _batchNumber, address _newOwner) public',
  'function getDrugBatch(uint256 _batchNumber) public view returns (tuple(uint256 batchNumber, string drugName, address currentOwner, uint256 expiryDate, uint256 quantity, string ipfsHash, uint8 status) drug)',
  'function verifyDrug(uint256 _batchNumber) public view returns (bool isAuthentic, bool isExpired, bool isRecalled)',
  'function recallDrug(uint256 _batchNumber) public',
  'function getDrugTransferHistory(uint256 _batchNumber) public view returns (tuple(address from, address to, uint256 timestamp, string location, string notes, uint8 status)[])',
  'function getManufacturerBatches(address _manufacturer) public view returns (uint256[])',
];

export class BlockchainService {
  constructor() {
    this.provider = null;
    this.signer = null;
    this.contract = null;
    this.account = null;
  }

  isMetaMaskAvailable() {
    return typeof window !== 'undefined' && !!window.ethereum;
  }

  async connectWallet() {
    try {
      if (!this.isMetaMaskAvailable()) {
        // MetaMask not available - this is optional, don't treat as error
        console.log('ℹ️ MetaMask not available. You can still use JWT authentication.');
        return { 
          success: false, 
          error: 'MetaMask not installed',
          isOptional: true 
        };
      }

      // Request account access
      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      });
      
      // Check network
      const chainId = await window.ethereum.request({ 
        method: 'eth_chainId' 
      });
      
      if (parseInt(chainId, 16) !== parseInt(NETWORK_ID)) {
        await this.switchNetwork();
      }

      this.provider = new ethers.providers.Web3Provider(window.ethereum);
      this.signer = this.provider.getSigner();
      this.account = accounts[0];

      if (CONTRACT_ADDRESS) {
        this.contract = new ethers.Contract(
          CONTRACT_ADDRESS,
          CONTRACT_ABI,
          this.signer
        );
      }

      return { success: true, account: accounts[0] };
    } catch (error) {
      console.error('Wallet connection error:', error);
      return { success: false, error: error.message };
    }
  }

  async switchNetwork() {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${parseInt(NETWORK_ID).toString(16)}` }],
      });
    } catch (switchError) {
      if (switchError.code === 4902) {
        // Network not added to MetaMask
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: `0x${parseInt(NETWORK_ID).toString(16)}`,
            chainName: 'Sepolia',
            rpcUrls: ['https://sepolia.infura.io/v3/YOUR_INFURA_KEY'],
            nativeCurrency: {
              name: 'Sepolia ETH',
              symbol: 'ETH',
              decimals: 18,
            },
            blockExplorerUrls: ['https://sepolia.etherscan.io'],
          }],
        });
      }
    }
  }

  async isConnected() {
    return this.account !== null;
  }

  async getAccount() {
    return this.account;
  }

  async registerUser(name, email, role) {
    try {
      if (!this.contract) throw new Error('Contract not initialized');
      const tx = await this.contract.registerUser(name, email, role);
      const receipt = await tx.wait();
      return { success: true, transactionHash: receipt.transactionHash };
    } catch (error) {
      console.error('Register user error:', error);
      return { success: false, error: error.message };
    }
  }

  async createDrugBatch(drugName, batchNumber, expiryDate, quantity, ipfsHash) {
    try {
      if (!this.contract) throw new Error('Contract not initialized');
      const tx = await this.contract.createDrugBatch(
        drugName,
        batchNumber,
        Math.floor(expiryDate / 1000), // Convert to seconds
        quantity,
        ipfsHash
      );
      const receipt = await tx.wait();
      return { success: true, transactionHash: receipt.transactionHash };
    } catch (error) {
      console.error('Create drug batch error:', error);
      return { success: false, error: error.message };
    }
  }

  async transferDrugOwnership(batchNumber, newOwner) {
    try {
      if (!this.contract) throw new Error('Contract not initialized');
      const tx = await this.contract.transferDrugOwnership(batchNumber, newOwner);
      const receipt = await tx.wait();
      return { success: true, transactionHash: receipt.transactionHash };
    } catch (error) {
      console.error('Transfer ownership error:', error);
      return { success: false, error: error.message };
    }
  }

  async getDrugBatch(batchNumber) {
    try {
      if (!this.contract) throw new Error('Contract not initialized');
      const drug = await this.contract.getDrugBatch(batchNumber);
      return { success: true, drug };
    } catch (error) {
      console.error('Get drug batch error:', error);
      return { success: false, error: error.message };
    }
  }

  async verifyDrug(batchNumber) {
    try {
      if (!this.contract) throw new Error('Contract not initialized');
      const result = await this.contract.verifyDrug(batchNumber);
      return { 
        success: true, 
        isAuthentic: result.isAuthentic,
        isExpired: result.isExpired,
        isRecalled: result.isRecalled,
      };
    } catch (error) {
      console.error('Verify drug error:', error);
      return { success: false, error: error.message };
    }
  }

  async recallDrug(batchNumber) {
    try {
      if (!this.contract) throw new Error('Contract not initialized');
      const tx = await this.contract.recallDrug(batchNumber);
      const receipt = await tx.wait();
      return { success: true, transactionHash: receipt.transactionHash };
    } catch (error) {
      console.error('Recall drug error:', error);
      return { success: false, error: error.message };
    }
  }

  async getDrugTransferHistory(batchNumber) {
    try {
      if (!this.contract) throw new Error('Contract not initialized');
      const history = await this.contract.getDrugTransferHistory(batchNumber);
      return { success: true, history };
    } catch (error) {
      console.error('Get transfer history error:', error);
      return { success: false, error: error.message };
    }
  }

  async getManufacturerBatches(manufacturerAddress) {
    try {
      if (!this.contract) throw new Error('Contract not initialized');
      const batches = await this.contract.getManufacturerBatches(manufacturerAddress);
      return { success: true, batches };
    } catch (error) {
      console.error('Get manufacturer batches error:', error);
      return { success: false, error: error.message };
    }
  }

  disconnect() {
    this.provider = null;
    this.signer = null;
    this.contract = null;
    this.account = null;
  }
}

export default new BlockchainService();
