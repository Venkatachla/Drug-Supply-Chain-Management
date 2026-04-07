/**
 * Token Initialization Service
 * Handles METMAK token deployment and distribution to test accounts
 */

const ethers = require('ethers');
require('dotenv').config();

class TokenInitializationService {
  constructor() {
    this.provider = null;
    this.signer = null;
    this.metmakAddress = null;
    this.contractABI = [
      'function balanceOf(address account) public view returns (uint256)',
      'function distribute(address[] calldata recipients, uint256[] calldata amounts) external',
      'function transfer(address to, uint256 amount) external returns (bool)',
      'function approve(address spender, uint256 amount) external returns (bool)',
      'event Transfer(address indexed from, address indexed to, uint256 value)',
    ];
  }

  /**
   * Initialize connection to blockchain
   */
  async initialize() {
    try {
      console.log('[TokenService] Initializing token distribution service...');

      // Connect to blockchain
      this.provider = new ethers.JsonRpcProvider(process.env.ETHEREUM_RPC_URL);
      this.signer = new ethers.Wallet(process.env.PRIVATE_KEY, this.provider);

      // Wait for connection
      const network = await this.provider.getNetwork();
      console.log(`[TokenService] ✓ Connected to network: ${network.name} (Chain ID: ${network.chainId})`);

      return true;
    } catch (error) {
      console.error('[TokenService] Connection failed:', error.message);
      throw error;
    }
  }

  /**
   * Deploy METMAK token contract
   */
  async deployMETMAK() {
    try {
      console.log('[TokenService] Deploying METMAK token...');

      // METMAK contract bytecode (simplified constructor + distribute function)
      const metmakCode = require('./metmakBytecode.json'); // We'll inline this

      // For now, check if contract address is in env
      if (process.env.METMAK_TOKEN_ADDRESS) {
        console.log(`[TokenService] ✓ Using existing METMAK: ${process.env.METMAK_TOKEN_ADDRESS}`);
        return process.env.METMAK_TOKEN_ADDRESS;
      }

      console.log('[TokenService] METMAK contract not found. Please deploy manually.');
      return null;
    } catch (error) {
      console.error('[TokenService] Deployment failed:', error.message);
      return null;
    }
  }

  /**
   * Distribute tokens to test accounts
   */
  async distributeTokensToAccounts() {
    try {
      const metmakAddress = process.env.METMAK_TOKEN_ADDRESS;

      if (!metmakAddress) {
        console.warn('[TokenService] METMAK address not configured. Skipping distribution.');
        return false;
      }

      console.log('[TokenService] 💰 Distributing 100 METMAK tokens to test accounts...');

      // Create contract instance
      const metmak = new ethers.Contract(metmakAddress, this.contractABI, this.signer);

      // Get all test accounts (hardhat provides 20 by default)
      const testAccounts = [
        '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', // Account 0
        '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', // Account 1
        '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', // Account 2
        '0x90F79bf6EB2c4f870365E785982E1f101E93b906', // Account 3
        '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65', // Account 4
        '0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc', // Account 5
        '0x976EA74026E726554dB657fA54763abd0C3a0aa9', // Account 6
        '0x14dC79964da2C08b23698B3D3cc7Ca32193d9955', // Account 7
        '0x23618e81E3f5cdF7f54C3d65f7FBc0aBf5B21E8f', // Account 8
        '0xa0Ee7A142d267C1f36714E4a8F75612F20a79720', // Account 9
        '0xBcd4042DE499D14e55001CcbB24a551F3b954096', // Account 10
        '0x71bE63f3384f5fb98995898A86B02Fb2426c5788', // Account 11
        '0xFABB0ac9d68B0B445fB7357272Ff202C5651694a', // Account 12
        '0x1CBd3b2770909D4e10f157cABC84C7264073C9Ec', // Account 13
        '0xdF3e18d64BC6A983f673Ab319CCaE4f1a57C7097', // Account 14
        '0xcd3B766CCDd6AE721141F452C550Ca635964ce71', // Account 15
        '0x2546BcD3c84621e976D8185a91A922aE77ECEc30', // Account 16
        '0xbDA5747bFD65F08deb54cb465eB87D40e51B197E', // Account 17
        '0xdD2FD4581271e230360230F9337D5c0430Bf44C0', // Account 18
        '0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199', // Account 19
      ];

      // Check if already distributed
      const balance = await metmak.balanceOf(testAccounts[0]);
      const expectedAmount = ethers.parseEther('100');

      if (balance >= expectedAmount) {
        console.log('[TokenService] ✓ Tokens already distributed to accounts');
        return true;
      }

      // Prepare distribution
      const amounts = testAccounts.map(() => ethers.parseEther('100'));

      console.log(`[TokenService] 📤 Distributing to ${testAccounts.length} accounts...`);

      // Distribute in batches
      const batchSize = 10;
      for (let i = 0; i < testAccounts.length; i += batchSize) {
        const batchAccounts = testAccounts.slice(i, i + batchSize);
        const batchAmounts = amounts.slice(i, i + batchSize);

        console.log(
          `[TokenService]   → Batch ${Math.floor(i / batchSize) + 1}: Accounts ${i + 1}-${Math.min(
            i + batchSize,
            testAccounts.length
          )}`
        );

        try {
          const tx = await metmak.distribute(batchAccounts, batchAmounts);
          const receipt = await tx.wait(1);
          console.log(`[TokenService]   ✓ Batch completed (Block: ${receipt.blockNumber})`);
        } catch (error) {
          console.warn(`[TokenService]   ⚠ Batch ${Math.floor(i / batchSize) + 1} failed:`, error.message);
          // Continue with next batch
        }
      }

      console.log('[TokenService] ✅ Token distribution completed!');

      // Verify
      await this.verifyDistribution(metmak, testAccounts);

      return true;
    } catch (error) {
      console.error('[TokenService] Distribution failed:', error.message);
      return false;
    }
  }

  /**
   * Verify token distribution
   */
  async verifyDistribution(metmak, accounts) {
    try {
      console.log('[TokenService] 🧪 Verifying token distribution...');

      let successCount = 0;
      const checkAccounts = accounts.slice(0, 5); // Check first 5

      for (let i = 0; i < checkAccounts.length; i++) {
        const balance = await metmak.balanceOf(checkAccounts[i]);
        const formatted = ethers.formatEther(balance);
        const status = balance >= ethers.parseEther('100') ? '✓' : '✗';
        console.log(`[TokenService]   ${status} Account ${i}: ${formatted} METMAK`);

        if (balance >= ethers.parseEther('100')) {
          successCount++;
        }
      }

      const unCheckedCount = accounts.length - checkAccounts.length;
      if (unCheckedCount > 0) {
        console.log(`[TokenService]   ... and ${unCheckedCount} more accounts`);
      }

      console.log(`[TokenService] ✓ Verified: ${successCount}/${checkAccounts.length} accounts have 100+ METMAK\n`);

      return successCount === checkAccounts.length;
    } catch (error) {
      console.error('[TokenService] Verification failed:', error.message);
      return false;
    }
  }

  /**
   * Get account balance
   */
  async getBalance(address) {
    try {
      const metmakAddress = process.env.METMAK_TOKEN_ADDRESS;
      if (!metmakAddress) return null;

      const metmak = new ethers.Contract(metmakAddress, this.contractABI, this.provider);
      const balance = await metmak.balanceOf(address);

      return ethers.formatEther(balance);
    } catch (error) {
      console.error('[TokenService] Balance check failed:', error.message);
      return null;
    }
  }
}

module.exports = TokenInitializationService;
