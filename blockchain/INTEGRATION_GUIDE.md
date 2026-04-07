# 🔗 Integration Guide - Blockchain Layer

## Quick Start

The smart contract is now deployed and ready to use!

### Contract Address
```
0x5FbDB2315678afecb367f032d93F642f64180aa3
```

### Chain ID
```
31337 (Hardhat Local Network)
```

---

## 📋 For Backend Integration

### 1. Update Your Backend `.env`

```env
# Smart Contract Configuration
BLOCKCHAIN_CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
BLOCKCHAIN_NETWORK=hardhat
BLOCKCHAIN_NETWORK_ID=31337
BLOCKCHAIN_RPC_URL=http://127.0.0.1:8545

# For reference - will be different in production
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
SEPOLIA_CONTRACT_ADDRESS=<will-be-updated-after-testnet-deploy>
```

### 2. Backend Service Usage

Your blockchain service (if you have one) should now use:

```javascript
const contractAddress = process.env.BLOCKCHAIN_CONTRACT_ADDRESS;
const networkRPC = process.env.BLOCKCHAIN_RPC_URL;

// Use in ethers.js providers
const provider = new ethers.providers.JsonRpcProvider(networkRPC);
```

### 3. Smart Contract ABI

The ABI is automatically generated in:
```
blockchain/artifacts/contracts/DrugSupplyChain.json
```

Use this JSON file to:
- Generate TypeScript types for backend
- Import into your Node.js services
- Create contract interfaces

---

## 🎨 For Frontend Integration

### 1. Update Your Frontend `.env.local`

```env
# Blockchain Configuration
REACT_APP_CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
REACT_APP_NETWORK_ID=31337
REACT_APP_RPC_URL=http://127.0.0.1:8545

# For production (after testnet deployment)
REACT_APP_SEPOLIA_CONTRACT_ADDRESS=<will-be-updated>
REACT_APP_SEPOLIA_NETWORK_ID=11155111
REACT_APP_SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
```

### 2. React Component Example

```javascript
import { ethers } from 'ethers';
import DrugSupplyChainABI from '../contracts/DrugSupplyChain.json';

const CONTRACT_ADDRESS = process.env.REACT_APP_CONTRACT_ADDRESS;

export const getContractInstance = async () => {
  const provider = new ethers.providers.Web3Provider(window.ethereum);
  const signer = provider.getSigner();
  
  return new ethers.Contract(
    CONTRACT_ADDRESS,
    DrugSupplyChainABI.abi,
    signer
  );
};

// Example: Register user
export const registerUser = async (name, email, role) => {
  const contract = await getContractInstance();
  const tx = await contract.registerUser(name, email, role);
  await tx.wait();
  return tx;
};

// Example: Create drug batch
export const createDrugBatch = async (drugName, batchNumber, expiryDate, quantity, ipfsHash) => {
  const contract = await getContractInstance();
  const tx = await contract.createDrugBatch(
    drugName, 
    batchNumber, 
    expiryDate, 
    quantity, 
    ipfsHash
  );
  await tx.wait();
  return tx;
};
```

### 3. Smart Contract Functions Available

#### User Management
```javascript
// Register user
await contract.registerUser(name, email, role);

// Get user details
const user = await contract.getUser(address);

// Update role (only regulator)
await contract.updateUserRole(userAddress, newRole);
```

#### Drug Batch Operations
```javascript
// Create drug batch (only manufacturer)
await contract.createDrugBatch(drugName, batchNumber, expiryDate, quantity, ipfsHash);

// Get batch details
const batch = await contract.getDrugBatch(batchNumber);

// Get manufacturer batches
const batches = await contract.getManufacturerBatches(manufacturerAddress);
```

#### Transfer & Ownership
```javascript
// Transfer drug to new owner
await contract.transferDrugOwnership(batchNumber, newOwnerAddress);

// Get transfer history
const history = await contract.getTransferHistory(batchNumber);
```

#### Verification & Recall
```javascript
// Verify drug
const [isAuthentic, isExpired, isRecalled] = await contract.verifyDrug(batchNumber);

// Recall drug
await contract.recallDrug(batchNumber);

// Check if recalled
const recalled = await contract.isRecalled(batchNumber);
```

#### Queries
```javascript
// Get compliance report
const report = await contract.generateComplianceReport(batchNumber);

// Get audit trail
const [owner, status, recalled, transferCount] = await contract.auditDrug(batchNumber);

// Get total counts
const totalUsers = await contract.getTotalUsers();
const totalBatches = await contract.getTotalBatches();
```

---

## 🧪 Testing the Contract

### Run Local Hardhat Node

**Terminal 1** - Start the node:
```bash
cd blockchain
npm run node
```

**Terminal 2** - Run tests:
```bash
cd blockchain
npm test
```

**Terminal 3** - Use the contract in your app:
```bash
# Your app connects to http://127.0.0.1:8545
```

---

## 🔄 Workflow Example

### User Registration Flow

```javascript
// Frontend
1. User connects wallet
2. User fills registration form
3. Frontend calls contract registerUser()
4. Blockchain records user and emits event
5. Frontend listens for UserRegistered event
6. Backend indexer picks up event
7. Backend saves user to MongoDB
8. Frontend shows confirmation
```

### Drug Tracking Flow

```javascript
// Manufacturer
1. Manufacturer creates drug batch (createDrugBatch)
   → Blockchain records with unique batch number
   ↓
// Backend
2. Backend indexes event and saves to MongoDB
   ↓
// Distributor
3. Distributor receives drug (transferDrugOwnership)
   → Blockchain records transfer
   ↓
// Backend
4. Backend updates transfer history
   ↓
// Pharmacy
5. Pharmacy dispenses drug
   ↓
// Regulator
6. Regulator can verify at any time (verifyDrug)
   ↓
// Patient
7. Patient can scan QR code to verify authenticity
```

---

## 🔍 Contract Events

Your backend should listen for these events:

```javascript
const contract = new ethers.Contract(
  CONTRACT_ADDRESS,
  ABI,
  provider
);

// Listen for user registration
contract.on('UserRegistered', (userAddress, name, role, event) => {
  console.log(`User registered: ${name}`);
  // Save to database
});

// Listen for drug batch creation
contract.on('DrugBatchCreated', (batchNumber, drugName, manufacturer, quantity, event) => {
  console.log(`Drug batch created: ${drugName}`);
  // Save to database
});

// Listen for ownership transfer
contract.on('OwnershipTransferred', (batchNumber, from, to, event) => {
  console.log(`Drug transferred from ${from} to ${to}`);
  // Update database
});

// Listen for drug recall
contract.on('DrugRecalled', (batchNumber, recalledBy, event) => {
  console.log(`Drug recalled: ${batchNumber}`);
  // Flag in database
});
```

---

## 📊 User Roles

Use these numeric values when registering users:

```javascript
const UserRoles = {
  SUPPLIER: 0,
  MANUFACTURER: 1,
  DISTRIBUTOR: 2,
  PHARMACY: 3,
  REGULATOR: 4,
  PATIENT: 5
};

// Example: Register manufacturer
await contract.registerUser("Pharma Corp", "admin@pharma.com", 1);
```

---

## 📦 Drug Status Values

Use these numeric values for drug status:

```javascript
const DrugStatus = {
  CREATED: 0,
  IN_TRANSIT: 1,
  IN_WAREHOUSE: 2,
  DISPENSED: 3,
  RECALLED: 4
};

// Example: Update status to in transit
await contract.updateDrugStatus(batchNumber, 1);
```

---

## 🚀 Deployment Flow

### Current Status: ✅ Local Development

```
Local Hardhat Network (31337)
↓
Ready for Backend Integration
↓
Ready for Frontend Integration
```

### Next: Testnet Deployment

```
1. Get Sepolia Testnet funds (faucet)
2. Update blockchain/.env with PRIVATE_KEY and SEPOLIA_RPC_URL
3. Run: npm run deploy:sepolia
4. Update backend/frontend .env with new contract address
5. Test on Sepolia
```

### Then: Mainnet Deployment

```
1. Conduct security audit
2. Fund mainnet wallet
3. Run: npm run deploy -- --network mainnet
4. Update all client .env files
5. Launch to production
```

---

## 🛠️ Useful Commands

```bash
# Compile contract
npm run compile

# Run tests
npm test

# Start local node
npm run node

# Deploy to hardhat
npm run deploy

# Deploy to sepolia
npm run deploy:sepolia

# Get contract coverage
npm run coverage
```

---

## 📖 Working with the Contract

### Getting Contract Information

```javascript
// Get total users
const count = await contract.getTotalUsers();
console.log(`Total users: ${count}`);

// Get all batch numbers
const batches = await contract.getAllBatchNumbers();
console.log(`All batches: ${batches}`);

// Get total batches
const totalBatches = await contract.getTotalBatches();
console.log(`Total batches: ${totalBatches}`);
```

### Checking Permissions

```javascript
// Check if address is regulator
const isReg = await contract.isRegulator(address);

// Get specific user
const user = await contract.getUser(address);
console.log(`User role: ${user.role}`);
```

---

## 🔐 Security Notes

1. **Never expose private keys** - Use environment variables
2. **Always validate on-chain** - Don't trust frontend-only validation
3. **Use events for indexing** - Don't poll repeatedly
4. **Set gas limits** - Prevent accidental overspending
5. **Test on testnet first** - Before mainnet deployment

---

## ⚠️ Common Issues

### Issue: "Cannot read property 'ethereum' of undefined"
**Solution**: User doesn't have MetaMask installed or not connected

### Issue: "Network mismatch"
**Solution**: Check .env files match the chain ID (31337 for local)

### Issue: "Contract address is not a contract"
**Solution**: Make sure contract is deployed to that address

### Issue: "User already registered"
**Solution**: Check if user is trying to register twice

### Issue: "Only manufacturers can call this"
**Solution**: User role must be MANUFACTURER (1)

---

## 📞 Support

For issues with:
- **Smart Contract**: See contracts/DrugSupplyChain.sol
- **Tests**: See test/DrugSupplyChain.test.js
- **Configuration**: See hardhat.config.js
- **Deployment**: See scripts/deploy.js

---

Generated: 2026-02-22
Status: ✅ Ready for Integration

