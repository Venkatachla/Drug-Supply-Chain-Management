// Deployment script for DrugSupplyChain & METMAK token
const hre = require("hardhat");

async function main() {
  console.log("🚀 Starting Blockchain Deployment...\n");

  try {
    // ======== Deploy METMAK Token ========
    console.log("📝 Deploying METMAK token contract...");
    const METMAK = await hre.ethers.getContractFactory("METMAK");
    const metmak = await METMAK.deploy();
    await metmak.deployed();
    
    console.log("✅ METMAK token deployed successfully!");
    console.log(`📍 METMAK Address: ${metmak.address}`);
    
    // ======== Deploy DrugSupplyChain ========
    console.log("\n📝 Deploying DrugSupplyChain contract...");
    const DrugSupplyChain = await hre.ethers.getContractFactory("DrugSupplyChain");
    const drugContract = await DrugSupplyChain.deploy();
    await drugContract.deployed();
    
    console.log("✅ DrugSupplyChain deployed successfully!");
    console.log(`📍 DrugSupplyChain Address: ${drugContract.address}`);
    
    // ======== Get All Test Accounts ========
    console.log("\n👥 Distributing 100 METMAK tokens to all test accounts...");
    const accounts = await hre.ethers.getSigners();
    const deployer = accounts[0];
    
    console.log(`📊 Total accounts: ${accounts.length}`);
    console.log(`✓ Deployer: ${deployer.address}`);
    
    // ======== Distribute Tokens ========
    const tokenAmount = hre.ethers.utils.parseEther("100"); // 100 tokens with 18 decimals
    const recipients = accounts.map(acc => acc.address);
    const amounts = accounts.map(() => tokenAmount);
    
    console.log(`\n💰 Distributing 100 tokens to each account...`);
    const tx = await metmak.distribute(recipients, amounts);
    await tx.wait();
    
    console.log("✅ Token distribution completed!");
    
    // ======== Verify Distribution ========
    console.log("\n🧪 Verifying token distribution...");
    for (let i = 0; i < Math.min(5, accounts.length); i++) {
      const balance = await metmak.balanceOf(accounts[i].address);
      const balanceFormatted = hre.ethers.utils.formatEther(balance);
      console.log(`✓ Account ${i}: ${balanceFormatted} METMAK`);
    }
    console.log(`... and ${Math.max(0, accounts.length - 5)} more accounts`);
    
    // ======== Display Summary ========
    console.log("\n" + "=".repeat(60));
    console.log("📋 DEPLOYMENT SUMMARY");
    console.log("=".repeat(60));
    console.log(`✅ METMAK Token Address: ${metmak.address}`);
    console.log(`✅ DrugSupplyChain Address: ${drugContract.address}`);
    console.log(`✅ Total Accounts: ${accounts.length}`);
    console.log(`✅ Tokens per Account: 100 METMAK`);
    console.log(`✅ Total Distributed: ${accounts.length * 100} METMAK`);
    
    // Display network info
    const network = await hre.ethers.provider.getNetwork();
    console.log(`🌐 Network: ${network.name} (Chain ID: ${network.chainId})`);
    
    const deploymentBlock = await hre.ethers.provider.getBlockNumber();
    console.log(`📦 Deployment Block: ${deploymentBlock}`);
    console.log("=".repeat(60));
    
    // Save deployment info
    console.log("\n📝 Add to your .env file:");
    console.log(`CONTRACT_ADDRESS=${drugContract.address}`);
    console.log(`METMAK_TOKEN_ADDRESS=${metmak.address}`);
    
    console.log("\n✨ Deployment complete! All accounts initialized with 100 METMAK tokens.");
    
    return {
      drugContract: drugContract.address,
      metmak: metmak.address
    };
    
  } catch (error) {
    console.error("❌ Deployment failed:", error.message);
    console.error(error);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
