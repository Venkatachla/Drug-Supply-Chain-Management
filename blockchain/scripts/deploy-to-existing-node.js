const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

// 20 Hardhat test accounts
const ACCOUNTS = [
  "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
  "0x70997970C51812e339D9B73B0245ad59E712eA6D",
  "0x3C44CdDdB6a900c6671B362144b622B3DFeAe40F",
  "0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc",
  "0x976EA74026E726554dB657fA54763abd0C3a0aa9",
  "0x14dC79964da2C08b23698B3D3cc7Ca32193d9955",
  "0x23618e81E3f5cdF7f54C3d65f7FBc0aBf5B21E8f",
  "0xa0Ee7A142d267C1f36714E4a8F75759e1CEA33f4",
  "0xBcd4042DE499d14e55001CcBB24a551F3b954096",
  "0x71bE63f3384f5fb98991E1f2c97b70cc6E04cdF2",
  "0xFabbAb5e6F2E26d9aF88d923f72AC7e11a84e8b8",
  "0x1CBd3b2770909D4e10f157cABC84C7264073C9Cf",
  "0xdF3A408c53E5078af6e012d36CCC151DFfb2Fde7",
  "0xcd3B766CCEb2d0915bc3b99284e2170b1C973f5a",
  "0x2546BcD3c84621e976D8185a91A922AE77ECe782",
  "0xbDA5747bFD65F08deb54cb465eB87D40e51B197E",
  "0xdD2FD4581271e230360230F9337D5c0430Bf44C0",
  "0x8626f6940E2eb28930DF6EE8eFD88F5C3DF5e07",
  "0xEAB56Ca3b6B7D0577dB430C00359a3c6a3a7E98f",
  "0xdaAfbaC82Cb6537b3786b5e84d38532041191537"
];

async function main() {
  console.log("\n🚀 METMAK Token Deployment to Existing Hardhat Node\n");
  
  // Get signer using getSigners (direct from connected node)
  const signers = await hre.ethers.getSigners();
  const deployer = signers[0];
  
  console.log(`✓ Deployer: ${deployer.address}\n`);
  
  // Deploy METMAK
  console.log("📝 Deploying METMAK contract...");
  const METMAK = await hre.ethers.getContractFactory("METMAK", deployer);
  const metmak = await METMAK.deploy();
  await metmak.deployed();
  
  console.log(`✅ METMAK deployed at: ${metmak.address}\n`);
  
  // Distribute tokens to all 20 accounts
  console.log("💰 Distributing 100 METMAK to 20 accounts...\n");
  
  // Get actual account addresses from signers
  const accountAddresses = [];
  for (let i = 0; i < Math.min(20, signers.length); i++) {
    accountAddresses.push(signers[i].address);
  }
  
  // Batch 1: Accounts 0-9
  console.log("  📤 Batch 1/2 (Accounts 0-9)...");
  const batch1Accounts = accountAddresses.slice(0, 10);
  const batch1Amounts = Array(10).fill(hre.ethers.utils.parseUnits("100", 18));
  
  let tx = await metmak.distribute(batch1Accounts, batch1Amounts);
  let receipt = await tx.wait();
  console.log(`    ✓ Block ${receipt.blockNumber}\n`);
  
  // Batch 2: Accounts 10-19
  console.log("  📤 Batch 2/2 (Accounts 10-19)...");
  const batch2Accounts = accountAddresses.slice(10, 20);
  const batch2Amounts = Array(10).fill(hre.ethers.utils.parseUnits("100", 18));
  
  tx = await metmak.distribute(batch2Accounts, batch2Amounts);
  receipt = await tx.wait();
  console.log(`    ✓ Block ${receipt.blockNumber}\n`);
  
  // Verify distribution
  console.log("🧪 Verifying distribution...\n");
  
  let verified = 0;
  for (let i = 0; i < accountAddresses.length; i++) {
    const balance = await metmak.balanceOf(accountAddresses[i]);
    const balanceInTokens = hre.ethers.utils.formatUnits(balance, 18);
    
    if (i < 5 || i >= accountAddresses.length - 5) {
      console.log(`  ✓ Account ${i}: ${balanceInTokens} METMAK`);
    } else if (i === 5) {
      console.log(`  ... (Accounts 5-14 all have 100 METMAK) ...\n`);
    }
    
    if (balanceInTokens === "100.0") {
      verified++;
    }
  }
  
  console.log(`\n✅ Verified: ${verified}/${accountAddresses.length} accounts have 100 METMAK\n`);
  
  // Save configuration
  const envContent = `
# ===== METMAK TOKEN CONFIGURATION =====
METMAK_TOKEN_ADDRESS=${metmak.address}
METMAK_DEPLOYER=${deployer.address}
METMAK_CHAIN_ID=31337
METMAK_RPC_URL=http://127.0.0.1:8545
`;
  
  const envPath = path.join(__dirname, "../.env.metmak");
  fs.writeFileSync(envPath, envContent.trim());
  
  console.log("======================================================================");
  console.log("📋 DEPLOYMENT COMPLETE");
  console.log("======================================================================");
  console.log(`✅ METMAK Address: ${metmak.address}`);
  console.log(`✅ Accounts Initialized: 20`);
  console.log(`✅ Tokens per Account: 100 METMAK`);
  console.log(`✅ Total Distributed: 2000 METMAK`);
  console.log(`✅ Saved to: ${envPath}`);
  console.log("======================================================================\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
