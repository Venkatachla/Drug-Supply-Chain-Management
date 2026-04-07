#!/usr/bin/env node

/**
 * Initialize Blockchain - Deploy METMAK and Distribute Tokens
 * Usage: node init-blockchain.js
 * 
 * This script:
 * 1. Connects to the Hardhat local blockchain
 * 2. Deploys METMAK token contract (if not already deployed)
 * 3. Distributes 100 METMAK tokens to each of 20 test accounts
 * 4. Saves contract addresses to .env file
 */

const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

const HARDHAT_ACCOUNTS = [
  "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
  "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
  "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
  "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
  "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65",
  "0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc",
  "0x976EA74026E726554dB657fA54763abd0C3a0aa9",
  "0x14dC79964da2C08b23698B3D3cc7Ca32193d9955",
  "0x23618e81E3f5cdF7f54C3d65f7FBc0aBf5B21E8f",
  "0xa0Ee7A142d267C1f36714E4a8F75612F20a79720",
  "0xBcd4042DE499D14e55001CcbB24a551F3b954096",
  "0x71bE63f3384f5fb98995898A86B02Fb2426c5788",
  "0xFABB0ac9d68B0B445fB7357272Ff202C5651694a",
  "0x1CBd3b2770909D4e10f157cABC84C7264073C9Ec",
  "0xdF3e18d64BC6A983f673Ab319CCaE4f1a57C7097",
  "0xcd3B766CCDd6AE721141F452C550Ca635964ce71",
  "0x2546BcD3c84621e976D8185a91A922aE77ECEc30",
  "0xbDA5747bFD65F08deb54cb465eB87D40e51B197E",
  "0xdD2FD4581271e230360230F9337D5c0430Bf44C0",
  "0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199",
];

async function initializeMETMAK() {
  console.log("\n" + "=".repeat(70));
  console.log("🔧 BLOCKCHAIN INITIALIZATION - METMAK Token Distribution");
  console.log("=".repeat(70) + "\n");

  try {
    // ===== Check Connection =====
    console.log("📡 Connecting to Hardhat network...");
    try {
      const network = await hre.ethers.provider.getNetwork();
      console.log(`✓ Connected to: ${network.name} (Chain ID: ${network.chainId})`);
    } catch (error) {
      console.error("❌ Failed to connect to Hardhat. Make sure Hardhat node is running:");
      console.error("   cd blockchain && npm run node");
      process.exit(1);
    }

    // ===== Deploy METMAK =====
    console.log("\n📝 Deploying METMAK token contract...");
    const METMAK = await hre.ethers.getContractFactory("METMAK");
    const metmak = await METMAK.deploy();
    await metmak.deployed();

    const metmakAddress = metmak.address;
    console.log(`✅ METMAK deployed at: ${metmakAddress}`);

    // ===== Distribute Tokens =====
    console.log(`\n💰 Distributing 100 METMAK to ${HARDHAT_ACCOUNTS.length} accounts...`);

    const tokenAmount = hre.ethers.utils.parseEther("100");
    const amounts = HARDHAT_ACCOUNTS.map(() => tokenAmount);

    // Distribute in batches
    const batchSize = 10;
    for (let i = 0; i < HARDHAT_ACCOUNTS.length; i += batchSize) {
      const batchAccounts = HARDHAT_ACCOUNTS.slice(i, i + batchSize);
      const batchAmounts = amounts.slice(i, i + batchSize);

      process.stdout.write(
        `  📤 Batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(
          HARDHAT_ACCOUNTS.length / batchSize
        )} (Accounts ${i + 1}-${Math.min(i + batchSize, HARDHAT_ACCOUNTS.length)})...`
      );

      const tx = await metmak.distribute(batchAccounts, batchAmounts);
      await tx.wait(1);
      console.log(" ✓");
    }

    console.log("✅ Token distribution completed!");

    // ===== Verify Distribution =====
    console.log("\n🧪 Verifying token distribution...");
    let successCount = 0;

    for (let i = 0; i < 5; i++) {
      const balance = await metmak.balanceOf(HARDHAT_ACCOUNTS[i]);
      const balanceFormatted = hre.ethers.utils.formatEther(balance);
      const status = balance.gte(tokenAmount) ? "✓" : "✗";
      console.log(`  ${status} Account ${i}: ${balanceFormatted} METMAK`);

      if (balance.gte(tokenAmount)) {
        successCount++;
      }
    }

    console.log(`  ... and ${Math.max(0, HARDHAT_ACCOUNTS.length - 5)} more accounts`);
    console.log(
      `✓ Verified: ${successCount}/5 sample accounts have 100+ METMAK\n`
    );

    // ===== Save to .env =====
    const envFilePath = path.join(__dirname, "../.env");
    let envContent = "";

    if (fs.existsSync(envFilePath)) {
      envContent = fs.readFileSync(envFilePath, "utf-8");
      // Remove old METMAK_TOKEN_ADDRESS if exists
      envContent = envContent
        .split("\n")
        .filter((line) => !line.startsWith("METMAK_TOKEN_ADDRESS="))
        .join("\n");
    }

    // Add new METMAK_TOKEN_ADDRESS
    if (!envContent.endsWith("\n")) {
      envContent += "\n";
    }
    envContent += `METMAK_TOKEN_ADDRESS=${metmakAddress}\n`;

    fs.writeFileSync(envFilePath, envContent);
    console.log("✅ Updated .env file with METMAK contract address\n");

    // ===== Summary =====
    console.log("=".repeat(70));
    console.log("📋 INITIALIZATION SUMMARY");
    console.log("=".repeat(70));
    console.log(`✅ METMAK Token Address: ${metmakAddress}`);
    console.log(`✅ Total Accounts Initialized: ${HARDHAT_ACCOUNTS.length}`);
    console.log(`✅ Tokens per Account: 100 METMAK`);
    console.log(`✅ Total Tokens Distributed: ${HARDHAT_ACCOUNTS.length * 100} METMAK`);
    console.log("=".repeat(70) + "\n");

    console.log("🚀 Blockchain initialization complete!");
    console.log("   You can now start the backend server:");
    console.log("   cd backend && npm start\n");

    return metmakAddress;
  } catch (error) {
    console.error("\n❌ Initialization failed:", error.message);
    console.error(error);
    process.exit(1);
  }
}

// Run initialization
initializeMETMAK()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
