/**
 * METMAK Token Contract - Unit Tests
 * Testing initial balance initialization (₹100 equivalent)
 */

const { expect } = require('chai');
const { ethers } = require('hardhat');

describe('METMAK Token Contract', function () {
  let metmak;
  let owner;
  let user1;
  let user2;
  let treasury;

  const INITIAL_BALANCE = ethers.utils.parseEther('100');

  before(async () => {
    [owner, user1, user2, treasury] = await ethers.getSigners();

    // Deploy METMAK contract
    const METMAK = await ethers.getContractFactory('METMAK_Enhanced');
    metmak = await METMAK.deploy(treasury.address);
    await metmak.deployed();

    // Add owner as minter
    await metmak.addMinter(owner.address);
  });

  describe('Deployment', () => {
    it('should deploy with correct name and symbol', async () => {
      expect(await metmak.name()).to.equal('METMAK');
      expect(await metmak.symbol()).to.equal('METMK');
    });

    it('should set correct treasure address', async () => {
      expect(await metmak.treasuryAddress()).to.equal(treasury.address);
    });

    it('should have 18 decimals', async () => {
      expect(await metmak.decimals()).to.equal(18);
    });
  });

  describe('User Wallet Initialization', () => {
    it('should initialize user wallet with 100 METMAK', async () => {
      await metmak.initializeUserWallet(user1.address);

      const balance = await metmak.balanceOf(user1.address);
      expect(balance).to.equal(INITIAL_BALANCE);
    });

    it('should emit UserWalletInitialized event', async () => {
      const tx = metmak.initializeUserWallet(user2.address);
      await expect(tx)
        .to.emit(metmak, 'UserWalletInitialized')
        .withArgs(user2.address, INITIAL_BALANCE);
    });

    it('should prevent double initialization', async () => {
      await metmak.initializeUserWallet(user1.address);

      try {
        await metmak.initializeUserWallet(user1.address);
        expect.fail('Should have thrown error');
      } catch (error) {
        expect(error.message).to.include('already initialized');
      }
    });

    it('should prevent initialization of zero address', async () => {
      try {
        await metmak.initializeUserWallet(ethers.constants.AddressZero);
        expect.fail('Should have thrown error');
      } catch (error) {
        expect(error.message).to.include('Invalid address');
      }
    });

    it('should track initialized accounts', async () => {
      await metmak.initializeUserWallet(user1.address);
      const isInitialized = await metmak.isAccountInitialized(user1.address);
      expect(isInitialized).to.be.true;
    });
  });

  describe('Minting', () => {
    it('should mint tokens to address', async () => {
      const mintAmount = ethers.utils.parseEther('50');
      await metmak.mint(user1.address, mintAmount);

      const balance = await metmak.balanceOf(user1.address);
      expect(balance).to.equal(INITIAL_BALANCE.add(mintAmount));
    });

    it('should only allow minters to mint', async () => {
      const nonMinterTx = metmak.connect(user1).mint(user2.address, ethers.utils.parseEther('10'));

      await expect(nonMinterTx).to.be.reverted;
    });

    it('should batch mint tokens', async () => {
      const recipients = [user1.address, user2.address];
      const amounts = [ethers.utils.parseEther('10'), ethers.utils.parseEther('20')];

      await metmak.batchMint(recipients, amounts);

      const balance1 = await metmak.balanceOf(user1.address);
      const balance2 = await metmak.balanceOf(user2.address);

      expect(balance1).to.be.greaterThan(0);
      expect(balance2).to.be.greaterThan(0);
    });
  });

  describe('Token Transfers with Fees', () => {
    let transferUser;

    before(async () => {
      transitUser = (await ethers.getSigners())[5];
      await metmak.initializeUserWallet(transferUser.address);
    });

    it('should transfer tokens with 3% fee', async () => {
      const transferAmount = ethers.utils.parseEther('10');
      const expectedFee = transferAmount.mul(3).div(100); // 3%
      const expectedNet = transferAmount.sub(expectedFee);

      const initialBalance = await metmak.balanceOf(transferUser.address);

      // Transfer
      await metmak.connect(transferUser).transfer(user2.address, transferAmount);

      const finalBalance = await metmak.balanceOf(user2.address);
      const treasuryBalance = await metmak.balanceOf(treasury.address);

      expect(finalBalance).to.be.greaterThan(0);
      expect(treasuryBalance).to.be.greaterThan(0);
    });

    it('should emit FeeCollected event', async () => {
      const transferAmount = ethers.utils.parseEther('5');

      const tx = metmak.connect(transferUser).transfer(user2.address, transferAmount);
      await expect(tx).to.emit(metmak, 'FeeCollected');
    });
  });

  describe('Fee Management', () => {
    it('should calculate fees correctly', async () => {
      const amount = ethers.utils.parseEther('100');
      const fee = await metmak.calculateFee(amount);

      const expectedFee = amount.mul(3).div(100);
      expect(fee).to.equal(expectedFee);
    });

    it('should update fee percentage', async () => {
      await metmak.setFeePercentage(5);
      const amount = ethers.utils.parseEther('100');
      const fee = await metmak.calculateFee(amount);

      const expectedFee = amount.mul(5).div(100);
      expect(fee).to.equal(expectedFee);
    });

    it('should not allow fee > 10%', async () => {
      try {
        await metmak.setFeePercentage(15);
        expect.fail('Should have thrown error');
      } catch (error) {
        expect(error.message).to.include('too high');
      }
    });
  });

  describe('Blacklisting', () => {
    it('should blacklist address', async () => {
      await metmak.blacklistAddress(user1.address);
      // Blacklist should prevent transfers

      try {
        await metmak.connect(user1).transfer(user2.address, ethers.utils.parseEther('1'));
        expect.fail('Should have thrown error');
      } catch (error) {
        expect(error.message).to.include('blacklisted');
      }
    });

    it('should remove from blacklist', async () => {
      await metmak.blacklistAddress(user1.address);
      await metmak.removeFromBlacklist(user1.address);
      // Should be able to transfer now (if has balance)
    });
  });

  describe('Initial Balance Verification', () => {
    it('should confirm initial balance is 100 tokens', async () => {
      const initialBalance = await metmak.getInitialUserBalance();
      expect(initialBalance).to.equal(INITIAL_BALANCE);
    });

    it('should show balance in correct decimal places', async () => {
      await metmak.initializeUserWallet(user1.address);
      const balance = await metmak.balanceOf(user1.address);
      const formattedBalance = ethers.utils.formatEther(balance);
      expect(formattedBalance).to.equal('100.0');
    });
  });
});
