/**
 * Initialize Blockchain with Token Distribution
 * Runs automatically when Hardhat node starts
 */

const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function initializeBlockchain() {
  console.log("\n🔧 Initializing blockchain with token distribution...\n");

  try {
    const [deployer, ...otherAccounts] = await hre.ethers.getSigners();
    const allAccounts = [deployer, ...otherAccounts];

    // Get existing METMAK contract if deployed, otherwise deploy
    let metmak;
    let metmakAddress = process.env.METMAK_TOKEN_ADDRESS;

    if (metmakAddress) {
      console.log(`✓ Using existing METMAK at: ${metmakAddress}`);
      metmak = await hre.ethers.getContractAt("METMAK", metmakAddress);
    } else {
      console.log("📝 Deploying METMAK token contract...");
      const METMAK = await hre.ethers.getContractFactory("METMAK");
      metmak = await METMAK.deploy();
      await metmak.deployed();
      metmakAddress = metmak.address;
      console.log(`✅ METMAK deployed at: ${metmakAddress}`);
    }

    // Check if tokens already distributed
    const account1Balance = await metmak.balanceOf(allAccounts[1].address);
    const expectedBalance = hre.ethers.utils.parseEther("100");

    if (account1Balance.gte(expectedBalance)) {
      console.log("✓ Tokens already distributed. Skipping distribution.");
      return metmakAddress;
    }

    // Distribute 100 METMAK tokens to each account
    console.log(`\n💰 Distributing 100 METMAK to ${allAccounts.length} accounts...`);

    const recipients = allAccounts.map((acc) => acc.address);
    const amounts = allAccounts.map(() => hre.ethers.utils.parseEther("100"));

    // Distribute in batches to avoid gas limits
    const batchSize = 10;
    for (let i = 0; i < recipients.length; i += batchSize) {
      const batchRecipients = recipients.slice(i, i + batchSize);
      const batchAmounts = amounts.slice(i, i + batchSize);

      console.log(`  📤 Distributing to accounts ${i + 1}-${Math.min(i + batchSize, recipients.length)}...`);
      const tx = await metmak.distribute(batchRecipients, batchAmounts);
      await tx.wait();
    }

    console.log("✅ Token distribution completed!\n");

    // Verify distribution
    console.log("🧪 Verifying distribution...");
    for (let i = 0; i < Math.min(3, allAccounts.length); i++) {
      const balance = await metmak.balanceOf(allAccounts[i].address);
      const balanceFormatted = hre.ethers.utils.formatEther(balance);
      console.log(`  ✓ Account ${i}: ${balanceFormatted} METMAK`);
    }

    console.log(`  ... and ${Math.max(0, allAccounts.length - 3)} more accounts\n`);

    // Save contract addresses to .env
    const envPath = path.join(__dirname, "../.env.local");
    const envContent = `REACT_APP_METMAK_ADDRESS=${metmakAddress}
REACT_APP_CHAIN_ID=31337
REACT_APP_RPC_URL=http://127.0.0.1:8545
`;

    if (!fs.existsSync(envPath)) {
      fs.writeFileSync(envPath, envContent);
      console.log(`📝 Created .env.local with contract addresses`);
    }

    console.log("✨ Blockchain initialization complete!\n");
    return metmakAddress;
  } catch (error) {
    console.error("❌ Initialization failed:", error.message);
    throw error;
  }
}

// Run if called directly
if (require.main === module) {
  initializeBlockchain()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

module.exports = { initializeBlockchain };
