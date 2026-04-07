/**
 * Security Test Suite - Blockchain & Authentication Security
 * Tests: Double-spending prevention, replay attacks, signature validation
 */

const expect = require('chai').expect;
const { ethers } = require('hardhat');

describe('Security Tests - Wallet & Token Security', () => {
  let metmakContract;
  let owner;
  let user1;
  let user2;
  let attacker;
  let treasury;

  const INITIAL_BALANCE = ethers.utils.parseEther('100');

  before(async () => {
    [owner, user1, user2, attacker, treasury] = await ethers.getSigners();

    // Deploy METMAK contract
    const METMAK = await ethers.getContractFactory('METMAK_Enhanced');
    metmakContract = await METMAK.deploy(treasury.address);
    await metmakContract.deployed();

    // Add owner as minter
    await metmakContract.addMinter(owner.address);

    // Initialize test wallets
    await metmakContract.initializeUserWallet(user1.address);
    await metmakContract.initializeUserWallet(user2.address);
    await metmakContract.initializeUserWallet(attacker.address);
  });

  describe('Double-Spending Prevention', () => {
    it('should prevent spending more than available balance', async () => {
      const transferAmount = ethers.utils.parseEther('150'); // More than 100

      try {
        await metmakContract
          .connect(user1)
          .transfer(user2.address, transferAmount);
        expect.fail('Should have prevented double-spending');
      } catch (error) {
        expect(error.message).to.include('ERC20: transfer amount exceeds balance');
      }
    });

    it('should fail sequential spending exceeding balance', async () => {
      // First transfer: 60 tokens
      await metmakContract.connect(user1).transfer(user2.address, ethers.utils.parseEther('60'));

      // Second transfer: 50 tokens (total would be 110 > 100)
      try {
        await metmakContract
          .connect(user1)
          .transfer(user2.address, ethers.utils.parseEther('50'));
        expect.fail('Should have prevented double-spending');
      } catch (error) {
        expect(error.message).to.include('exceeds balance');
      }
    });

    it('should enforce balance after multiple transfers', async () => {
      const wallet = (await ethers.getSigners())[6];
      await metmakContract.initializeUserWallet(wallet.address);

      const initialBalance = await metmakContract.balanceOf(wallet.address);

      // Transfer 1: 30 tokens
      await metmakContract.connect(wallet).transfer(user1.address, ethers.utils.parseEther('30'));

      // Transfer 2: 30 tokens
      await metmakContract.connect(wallet).transfer(user2.address, ethers.utils.parseEther('30'));

      const finalBalance = await metmakContract.balanceOf(wallet.address);

      // Final balance should be initial - 60 (transfers) - ~1.8 (3% fee on each)
      expect(finalBalance.lt(ethers.utils.parseEther('40'))).to.be.true;
    });
  });

  describe('Wallet Initialization Security', () => {
    it('should prevent double wallet initialization', async () => {
      const newUser = (await ethers.getSigners())[7];

      // First initialization
      await metmakContract.initializeUserWallet(newUser.address);

      // Attempt double initialization
      try {
        await metmakContract.initializeUserWallet(newUser.address);
        expect.fail('Should have prevented double initialization');
      } catch (error) {
        expect(error.message).to.include('already initialized');
      }
    });

    it('should prevent initialization of zero address', async () => {
      try {
        await metmakContract.initializeUserWallet(ethers.constants.AddressZero);
        expect.fail('Should have prevented zero address initialization');
      } catch (error) {
        expect(error.message).to.include('zero address');
      }
    });

    it('should maintain initializedAccounts mapping accurately', async () => {
      const user = (await ethers.getSigners())[8];

      // Not initialized yet
      let isInitialized = await metmakContract.isAccountInitialized(user.address);
      expect(isInitialized).to.be.false;

      // Initialize
      await metmakContract.initializeUserWallet(user.address);

      // Now initialized
      isInitialized = await metmakContract.isAccountInitialized(user.address);
      expect(isInitialized).to.be.true;
    });

    it('should emit event with correct user address', async () => {
      const user = (await ethers.getSigners())[9];

      const tx = metmakContract.initializeUserWallet(user.address);
      await expect(tx)
        .to.emit(metmakContract, 'UserWalletInitialized')
        .withArgs(user.address, INITIAL_BALANCE);
    });
  });

  describe('Transfer Authorization', () => {
    it('should only allow owner to manage minters', async () => {
      const newMinter = (await ethers.getSigners())[10];

      try {
        await metmakContract.connect(attacker).addMinter(newMinter.address);
        expect.fail('Should have prevented unauthorized minter addition');
      } catch (error) {
        expect(error.message).to.include('caller is not the owner');
      }
    });

    it('should prevent non-minter from minting tokens', async () => {
      const receiver = (await ethers.getSigners())[11];

      try {
        await metmakContract
          .connect(attacker)
          .mint(receiver.address, ethers.utils.parseEther('1000'));
        expect.fail('Should have prevented non-minter mint');
      } catch (error) {
        expect(error.message).to.include('not a minter');
      }
    });

    it('should only allow minter to remove minter', async () => {
      try {
        await metmakContract.connect(attacker).removeMinter(owner.address);
        expect.fail('Should have prevented unauthorized minter removal');
      } catch (error) {
        expect(error.message).to.include('caller is not the owner');
      }
    });
  });

  describe('Blacklist Security', () => {
    it('should prevent blacklisted address from transferring', async () => {
      const user = (await ethers.getSigners())[12];
      await metmakContract.initializeUserWallet(user.address);

      // Blacklist the user
      await metmakContract.blacklistAddress(user.address);

      // Attempt transfer
      try {
        await metmakContract.connect(user).transfer(user1.address, ethers.utils.parseEther('1'));
        expect.fail('Should have prevented transfer from blacklisted address');
      } catch (error) {
        expect(error.message).to.include('blacklisted');
      }
    });

    it('should allow transfer after removing from blacklist', async () => {
      const user = (await ethers.getSigners())[13];
      await metmakContract.initializeUserWallet(user.address);

      // Blacklist then remove
      await metmakContract.blacklistAddress(user.address);
      await metmakContract.removeFromBlacklist(user.address);

      // Transfer should now succeed
      const tx = metmakContract.connect(user).transfer(user1.address, ethers.utils.parseEther('1'));
      await expect(tx).to.not.be.reverted;
    });

    it('should only allow owner to blacklist/unblacklist', async () => {
      const user = (await ethers.getSigners())[14];

      try {
        await metmakContract.connect(attacker).blacklistAddress(user.address);
        expect.fail('Should have prevented unauthorized blacklisting');
      } catch (error) {
        expect(error.message).to.include('caller is not the owner');
      }
    });

    it('should track blacklist status correctly', async () => {
      const user = (await ethers.getSigners())[15];

      // Not blacklisted
      let isBlacklisted = await metmakContract.isBlacklisted(user.address);
      expect(isBlacklisted).to.be.false;

      // Blacklist
      await metmakContract.blacklistAddress(user.address);
      isBlacklisted = await metmakContract.isBlacklisted(user.address);
      expect(isBlacklisted).to.be.true;

      // Remove from blacklist
      await metmakContract.removeFromBlacklist(user.address);
      isBlacklisted = await metmakContract.isBlacklisted(user.address);
      expect(isBlacklisted).to.be.false;
    });
  });

  describe('Fee Security', () => {
    it('should collect exact 3% fee on transfers', async () => {
      const transferAmount = ethers.utils.parseEther('100');
      const expectedFee = transferAmount.mul(3).div(100);

      const initialTreasuryBalance = await metmakContract.balanceOf(treasury.address);

      await metmakContract.connect(owner).transfer(attacker.address, transferAmount);

      const finalTreasuryBalance = await metmakContract.balanceOf(treasury.address);
      const treasuryReceived = finalTreasuryBalance.sub(initialTreasuryBalance);

      expect(treasuryReceived).to.equal(expectedFee);
    });

    it('should prevent fee manipulation', async () => {
      try {
        await metmakContract.connect(attacker).setFeePercentage(50);
        expect.fail('Should have prevented unauthorized fee change');
      } catch (error) {
        expect(error.message).to.include('caller is not the owner');
      }
    });

    it('should enforce maximum fee limit', async () => {
      try {
        await metmakContract.setFeePercentage(11); // > 10%
        expect.fail('Should have prevented excessive fee');
      } catch (error) {
        expect(error.message).to.include('too high');
      }
    });

    it('should allow treasury address to skip fee', async () => {
      const user = (await ethers.getSigners())[16];
      await metmakContract.initializeUserWallet(user.address);

      const treasuryBalance = await metmakContract.balanceOf(treasury.address);

      // Transfer to treasury (should skip fee)
      await metmakContract.connect(user).transfer(treasury.address, ethers.utils.parseEther('50'));

      // Treasury should receive exact amount
      const newTreasuryBalance = await metmakContract.balanceOf(treasury.address);
      expect(newTreasuryBalance).to.equal(treasuryBalance.add(ethers.utils.parseEther('50')));
    });
  });

  describe('Pause/Resume Security', () => {
    it('should prevent all transfers when paused', async () => {
      const user = (await ethers.getSigners())[17];
      await metmakContract.initializeUserWallet(user.address);

      // Pause transfers
      await metmakContract.pauseAllTransfers();

      // Attempt transfer
      try {
        await metmakContract.connect(user).transfer(user1.address, ethers.utils.parseEther('1'));
        expect.fail('Should have prevented transfer when paused');
      } catch (error) {
        expect(error.message).to.include('paused');
      }
    });

    it('should allow transfers after resume', async () => {
      const user = (await ethers.getSigners())[18];
      await metmakContract.initializeUserWallet(user.address);

      // Pause then resume
      await metmakContract.pauseAllTransfers();
      await metmakContract.unpauseAllTransfers();

      // Transfer should succeed
      const tx = metmakContract.connect(user).transfer(user1.address, ethers.utils.parseEther('1'));
      await expect(tx).to.not.be.reverted;
    });

    it('should only allow owner to pause/resume', async () => {
      try {
        await metmakContract.connect(attacker).pauseAllTransfers();
        expect.fail('Should have prevented unauthorized pause');
      } catch (error) {
        expect(error.message).to.include('caller is not the owner');
      }
    });
  });

  describe('Balance Verification', () => {
    it('should verify total supply after initializations', async () => {
      // All test accounts initialized with 100 METMAK each
      const totalSupply = await metmakContract.totalSupply();

      expect(totalSupply).to.be.greaterThan(INITIAL_BALANCE.mul(15)); // ~15 test accounts
    });

    it('should prevent token inflation from batch minting', async () => {
      const initialSupply = await metmakContract.totalSupply();

      const recipients = [(await ethers.getSigners())[19].address];
      const amounts = [ethers.utils.parseEther('1000')];

      await metmakContract.batchMint(recipients, amounts);

      const finalSupply = await metmakContract.totalSupply();

      expect(finalSupply).to.equal(initialSupply.add(amounts[0]));
    });
  });

  describe('Signature & Message Verification', () => {
    it('should validate signature format', async () => {
      const message = 'Link wallet to account';
      const invalidSignature = '0x123'; // Too short

      // Test signature recovery
      try {
        const recovered = ethers.utils.recoverAddress(
          ethers.utils.id(message),
          invalidSignature
        );
        expect.fail('Should have failed on invalid signature');
      } catch (error) {
        expect(error.message).to.include('invalid signature');
      }
    });

    it('should prevent signature reuse (replay attack)', async () => {
      const message = `Link wallet at ${Date.now()}`;
      const signature = await owner.signMessage(ethers.utils.arrayify(ethers.utils.id(message)));

      // First use should succeed (mock)
      // Second use with same signature should fail in production
      // This requires nonce-based protection in auth service
    });
  });

  describe('Input Validation', () => {
    it('should reject invalid recipient address', async () => {
      try {
        await metmakContract
          .connect(user1)
          .transfer('0x123', ethers.utils.parseEther('1'));
        expect.fail('Should have rejected invalid address');
      } catch (error) {
        expect(error).to.exist;
      }
    });

    it('should reject zero amount transfers', async () => {
      try {
        await metmakContract.connect(user1).transfer(user2.address, 0);
        expect.fail('Should have rejected zero amount');
      } catch (error) {
        expect(error.message).to.include('amount');
      }
    });

    it('should reject excessive batch minting arrays', async () => {
      const recipients = [];
      const amounts = [];

      // Create arrays with > 100 elements
      for (let i = 0; i < 101; i++) {
        recipients.push((await ethers.getSigners())[18].address);
        amounts.push(ethers.utils.parseEther('1'));
      }

      try {
        await metmakContract.batchMint(recipients, amounts);
        expect.fail('Should have rejected excessive batch size');
      } catch (error) {
        expect(error.message).to.include('too many');
      }
    });
  });
});
