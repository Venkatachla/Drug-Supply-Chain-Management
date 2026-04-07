/**
 * Performance Test Suite - Load Testing & Stress Testing
 * Tests: Concurrent wallet creation, bulk transfers, system scalability
 */

const expect = require('chai').expect;
const { ethers } = require('hardhat');

describe('Performance Tests - System Load & Scalability', () => {
  let metmakContract;
  let owner;
  let treasury;

  const INITIAL_BALANCE = ethers.utils.parseEther('100');
  const PERFORMANCE_METRICS = {
    walletCreations: [],
    transfers: [],
    totalTime: 0
  };

  before(async () => {
    [owner, treasury] = await ethers.getSigners();

    const METMAK = await ethers.getContractFactory('METMAK_Enhanced');
    metmakContract = await METMAK.deploy(treasury.address);
    await metmakContract.deployed();

    await metmakContract.addMinter(owner.address);
  });

  describe('Wallet Initialization Performance', () => {
    it('should initialize single wallet in < 5 seconds', async () => {
      const user = (await ethers.getSigners())[1];

      const startTime = Date.now();
      await metmakContract.initializeUserWallet(user.address);
      const endTime = Date.now();

      const duration = endTime - startTime;
      PERFORMANCE_METRICS.walletCreations.push(duration);

      console.log(`Single wallet initialization: ${duration}ms`);
      expect(duration).to.be.lessThan(5000);
    });

    it('should initialize 10 wallets in < 30 seconds', async () => {
      const signers = await ethers.getSigners();
      const startTime = Date.now();

      const promises = [];
      for (let i = 2; i <= 11; i++) {
        promises.push(metmakContract.initializeUserWallet(signers[i].address));
      }

      await Promise.all(promises);
      const endTime = Date.now();

      const duration = endTime - startTime;
      PERFORMANCE_METRICS.walletCreations.push(duration / 10);

      console.log(`10 wallets initialization: ${duration}ms (avg: ${duration / 10}ms)`);
      expect(duration).to.be.lessThan(30000);
    });

    it('should batch mint tokens at scale', async () => {
      const signers = await ethers.getSigners();
      const recipients = [];
      const amounts = [];

      // Prepare batch of 50 recipients
      for (let i = 12; i < 62; i++) {
        recipients.push(signers[i].address);
        amounts.push(ethers.utils.parseEther('100'));
      }

      const startTime = Date.now();
      await metmakContract.batchMint(recipients, amounts);
      const endTime = Date.now();

      const duration = endTime - startTime;
      console.log(`Batch mint 50 wallets: ${duration}ms (avg: ${duration / 50}ms per wallet)`);

      expect(duration).to.be.lessThan(15000);
    });

    it('should initialize 100 wallets concurrently', async () => {
      const signers = await ethers.getSigners();
      // Using batch mint for 100 wallets
      const recipients = [];
      const amounts = [];

      for (let i = 0; i < 100; i++) {
        // Create new addresses for testing
        const wallet = ethers.Wallet.createRandom();
        recipients.push(wallet.address);
        amounts.push(INITIAL_BALANCE);
      }

      const startTime = Date.now();

      // Batch in groups of 50 (max)
      await metmakContract.batchMint(recipients.slice(0, 50), amounts.slice(0, 50));
      await metmakContract.batchMint(recipients.slice(50, 100), amounts.slice(50, 100));

      const endTime = Date.now();

      const duration = endTime - startTime;
      console.log(`Initialize 100 wallets: ${duration}ms (avg: ${duration / 100}ms per wallet)`);

      expect(duration).to.be.lessThan(20000); // Should complete in 20 seconds
    });
  });

  describe('Token Transfer Performance', () => {
    let tester1, tester2, tester3;

    before(async () => {
      const signers = await ethers.getSigners();
      tester1 = signers[62];
      tester2 = signers[63];
      tester3 = signers[64];

      await metmakContract.initializeUserWallet(tester1.address);
      await metmakContract.initializeUserWallet(tester2.address);
      await metmakContract.initializeUserWallet(tester3.address);
    });

    it('should transfer single token in < 2 seconds', async () => {
      const startTime = Date.now();
      await metmakContract.connect(tester1).transfer(tester2.address, ethers.utils.parseEther('1'));
      const endTime = Date.now();

      const duration = endTime - startTime;
      PERFORMANCE_METRICS.transfers.push(duration);

      console.log(`Single transfer: ${duration}ms`);
      expect(duration).to.be.lessThan(2000);
    });

    it('should transfer 10 times without degradation', async () => {
      const startTime = Date.now();

      for (let i = 0; i < 10; i++) {
        await metmakContract
          .connect(tester1)
          .transfer(tester2.address, ethers.utils.parseEther('0.1'));
      }

      const endTime = Date.now();
      const duration = endTime - startTime;
      const avgPerTransfer = duration / 10;

      console.log(`10 sequential transfers: ${duration}ms (avg: ${avgPerTransfer}ms)`);

      // Average should be similar to single transfer
      expect(avgPerTransfer).to.be.lessThan(2500);
    });

    it('should handle rapid transfers with fees', async () => {
      const transferAmount = ethers.utils.parseEther('1');
      const startTime = Date.now();

      for (let i = 0; i < 5; i++) {
        await metmakContract.connect(tester1).transfer(tester3.address, transferAmount);
      }

      const endTime = Date.now();
      const duration = endTime - startTime;

      console.log(`5 rapid transfers (with 3% fee): ${duration}ms`);
      expect(duration).to.be.lessThan(10000);

      // Verify balance after fee deductions
      const balance = await metmakContract.balanceOf(tester1.address);
      expect(balance).to.be.greaterThan(0);
    });

    it('should process concurrent transfers', async () => {
      const signers = await ethers.getSigners();
      const users = signers.slice(65, 75); // 10 users

      // Initialize all users
      for (const user of users) {
        await metmakContract.initializeUserWallet(user.address);
      }

      const startTime = Date.now();

      // All users transfer simultaneously
      const promises = [];
      for (let i = 0; i < users.length - 1; i++) {
        promises.push(
          metmakContract.connect(users[i]).transfer(users[i + 1].address, ethers.utils.parseEther('5'))
        );
      }

      await Promise.all(promises);
      const endTime = Date.now();

      const duration = endTime - startTime;
      console.log(`9 concurrent transfers: ${duration}ms (avg: ${duration / 9}ms)`);

      expect(duration).to.be.lessThan(15000);
    });
  });

  describe('Memory & Gas Usage', () => {
    it('should estimate gas for wallet initialization', async () => {
      const user = (await ethers.getSigners())[75];

      const tx = await metmakContract.estimateGas.initializeUserWallet(user.address);

      console.log(`Estimated gas for initialization: ${tx.toString()}`);

      // Gas should be reasonable (< 500k)
      expect(tx.lt(ethers.BigNumber.from('500000'))).to.be.true;
    });

    it('should estimate gas for transfer', async () => {
      const signers = await ethers.getSigners();
      const sender = signers[76];
      const receiver = signers[77];

      await metmakContract.initializeUserWallet(sender.address);

      const tx = await metmakContract
        .connect(sender)
        .estimateGas.transfer(receiver.address, ethers.utils.parseEther('1'));

      console.log(`Estimated gas for transfer: ${tx.toString()}`);

      expect(tx.lt(ethers.BigNumber.from('100000'))).to.be.true;
    });

    it('should estimate gas for batch minting', async () => {
      const recipients = [];
      const amounts = [];

      for (let i = 0; i < 50; i++) {
        recipients.push(ethers.Wallet.createRandom().address);
        amounts.push(ethers.utils.parseEther('100'));
      }

      const tx = await metmakContract.estimateGas.batchMint(recipients, amounts);

      console.log(`Estimated gas for batch mint (50): ${tx.toString()}`);

      expect(tx.lt(ethers.BigNumber.from('2000000'))).to.be.true;
    });
  });

  describe('Throughput Analysis', () => {
    it('should calculate wallet initialization throughput', () => {
      const avgTime = PERFORMANCE_METRICS.walletCreations.reduce((a, b) => a + b, 0)
        / PERFORMANCE_METRICS.walletCreations.length;

      const throughput = 1000 / avgTime; // Wallets per second

      console.log(`\nThroughput Analysis:`);
      console.log(`Average initialization time: ${avgTime}ms`);
      console.log(`Wallet initialization throughput: ${throughput.toFixed(2)} wallets/second`);

      expect(throughput).to.be.greaterThan(0.2); // At least 0.2 wallets/second
    });

    it('should calculate transfer throughput', () => {
      const avgTime = PERFORMANCE_METRICS.transfers.reduce((a, b) => a + b, 0)
        / PERFORMANCE_METRICS.transfers.length;

      const throughput = 1000 / avgTime; // Transfers per second

      console.log(`Average transfer time: ${avgTime}ms`);
      console.log(`Transfer throughput: ${throughput.toFixed(2)} transfers/second`);

      expect(throughput).to.be.greaterThan(0.5); // At least 0.5 transfers/second
    });
  });

  describe('Stress Testing', () => {
    it('should handle rapid state changes', async () => {
      const user = (await ethers.getSigners())[78];
      await metmakContract.initializeUserWallet(user.address);

      const startTime = Date.now();

      // Rapid fee percentage changes and reverts
      for (let i = 1; i <= 5; i++) {
        await metmakContract.setFeePercentage(i);
      }

      await metmakContract.setFeePercentage(3); // Reset to default

      const endTime = Date.now();
      const duration = endTime - startTime;

      console.log(`5 fee changes: ${duration}ms`);
      expect(duration).to.be.lessThan(10000);
    });

    it('should handle pause/resume cycles', async () => {
      const startTime = Date.now();

      for (let i = 0; i < 10; i++) {
        await metmakContract.pauseAllTransfers();
        await metmakContract.unpauseAllTransfers();
      }

      const endTime = Date.now();
      const duration = endTime - startTime;

      console.log(`10 pause/resume cycles: ${duration}ms`);
      expect(duration).to.be.lessThan(20000);
    });

    it('should handle rapid blacklist operations', async () => {
      const signers = await ethers.getSigners();
      const users = signers.slice(79, 89); // 10 users

      const startTime = Date.now();

      for (const user of users) {
        await metmakContract.blacklistAddress(user.address);
        await metmakContract.removeFromBlacklist(user.address);
      }

      const endTime = Date.now();
      const duration = endTime - startTime;

      console.log(`10 blacklist add/remove cycles: ${duration}ms`);
      expect(duration).to.be.lessThan(15000);
    });
  });

  describe('Scalability Summary', () => {
    it('should print performance summary', () => {
      console.log(`\n${'='.repeat(60)}`);
      console.log('PERFORMANCE TEST SUMMARY');
      console.log(`${'='.repeat(60)}`);
      console.log(`Wallet Initialization Tests: ${PERFORMANCE_METRICS.walletCreations.length} tests`);
      console.log(`Transfer Tests: ${PERFORMANCE_METRICS.transfers.length} tests`);
      console.log(`${'='.repeat(60)}\n`);
    });
  });
});
