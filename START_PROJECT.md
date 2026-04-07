# 🚀 START THE PROJECT - Quick Steps

## Prerequisites Check

Before starting, ensure you have:
- ✅ Node.js installed (v16 or higher)
- ✅ MongoDB running locally (`mongod` in terminal)
- ✅ Hardhat local network running OR Ganache/Truffle Suite
- ✅ MetaMask extension installed in browser

---

## 0️⃣ INITIALIZE BLOCKCHAIN WITH TOKENS (Run Once)

**This step deploys METMAK token and distributes 100 tokens to each test account**

```bash
cd "c:\Users\Venkatachala V\BlockChain\blockchain"
npm run node
```

**In a NEW terminal (while node is running):**

```bash
cd "c:\Users\Venkatachala V\BlockChain\blockchain"
node init-blockchain.js
```

**Expected output:**
```
✅ METMAK Token Address: 0x1234...
✅ Total Accounts Initialized: 20
✅ Tokens per Account: 100 METMAK
```

**What happens:**
- ✅ METMAK token contract is deployed
- ✅ All 20 Hardhat test accounts receive 100 METMAK tokens each
- ✅ Contract address is saved to `backend/.env`

---

## 1️⃣ START HARDHAT LOCAL NETWORK (Terminal 1)

```bash
cd "c:\Users\Venkatachala V\BlockChain\blockchain"
npm start
```

Expected output:
```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/
```

**Keep this terminal running** - it's your local Ethereum network

---

## 2️⃣ START BACKEND SERVER (Terminal 2)

```bash
cd "c:\Users\Venkatachala V\BlockChain\backend"
npm start
```

Expected output:
```
Server running on port 5000
Connected to MongoDB
Blockchain service initialized
```

**The backend will:**
- ✅ Connect to MongoDB
- ✅ Initialize blockchain service
- ✅ Setup API endpoints
- ✅ Listen on http://localhost:5000

---

## 3️⃣ START FRONTEND (Terminal 3)

```bash
cd "c:\Users\Venkatachala V\BlockChain\frontend"
npm run dev
```

Expected output:
```
VITE v4.x.x ready in xxx ms
➜ Local: http://localhost:5173/
```

**Visit:** http://localhost:5173/

---

## 4️⃣ CONNECT METAMASK (Browser)

1. Open http://localhost:5173/
2. Click **"Connect Wallet"** button
3. MetaMask pops up → Click **"Connect"**
4. Your wallet address appears on screen

---

## 5️⃣ CHECK TOKEN BALANCES (Optional)

**Verify each account has 100 METMAK tokens:**

```bash
# Get balance of Account 0 (Deployer)
curl http://localhost:5000/api/v1/blockchain/balance/0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266

# Expected response:
# { "success": true, "balance": "100", "unit": "METMAK" }
```

**Accounts have these tokens:**
```
Account 0:  0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 → 100 METMAK ✓
Account 1:  0x70997970C51812dc3A010C7d01b50e0d17dc79C8 → 100 METMAK ✓
Account 2:  0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC → 100 METMAK ✓
... and 17 more accounts
```

---

## 6️⃣ TEST A TRANSACTION

### Option A: Transfer Tokens (Frontend)

1. Navigate to **"Transactions"** or **"Transfer"** page
2. Enter:
   - **To Address:** Any wallet address (or use another test account)
   - **Amount:** 10 (tokens)
3. Click **"Send Transaction"**
4. MetaMask window pops up → Click **"Confirm"**
5. ✅ Transaction confirmed!

### Option B: Test via API (Terminal 4)

```bash
# Get account balance
curl http://localhost:5000/api/v1/blockchain/balance/0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266

# Transfer tokens
curl -X POST http://localhost:5000/api/v1/transactions/transfer \
  -H "Content-Type: application/json" \
  -d '{
    "toAddress": "0xC5c8b0b923eB3a3f8B927eeeD5249F39e496a58d",
    "amount": "10",
    "signature": "0x..."
  }'

# Get gas price
curl http://localhost:5000/api/v1/blockchain/gas-price
```

---

## 📊 MONITOR BLOCKCHAIN

### View Transactions in Console

Look for these messages in **Terminal 2 (Backend)**:

```
[BlockchainService] Initializing connection to http://127.0.0.1:8545
[BlockchainService] ✓ Connected to Ethereum provider
[BlockchainService] ✓ Transaction sent: 0xabcd1234...
[BlockchainService] ✓ Receipt: Block #123, Status: success
```

### View Transactions in Frontend

- **Wallet Balance:** Shows live balance update after each transaction
- **Transaction History:** Lists all recent transactions with hash and status
- **Gas Estimation:** Shows estimated cost before confirming

---

## 🔧 BLOCKCHAIN SERVICE API (Backend)

All methods are now available via `blockchainService`:

| Method | Purpose | Example |
|--------|---------|---------|
| `initialize()` | Connect to blockchain | Auto-runs on server start |
| `transferTokens(to, amount)` | Send ERC-20 tokens | Transfer 10 METMAK tokens |
| `getBalance(address)` | Check token balance | Get METMAK balance |
| `getEthBalance(address)` | Check ETH balance | Get native ETH balance |
| `verifySignature(msg, sig, addr)` | Verify MetaMask signature | Validate transaction |
| `getGasPrice()` | Current gas price | Check transaction cost |
| `getTransactionReceipt(txHash)` | Track transactions | Get tx confirmation |
| `estimateGas(method, params)` | Estimate gas cost | Plan transaction expense |
| `sendTransaction(method, params)` | Execute contract method | Call smart contract |
| `readContract(method, params)` | Read contract state | Query data |

---

## 💰 TEST ACCOUNTS (Hardhat Default)

These accounts have 10,000 ETH each:

```
Account 0 (Backend): 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb476caded87d1e0fb0f3e82bd9d7

Account 1: 0x70997970C51812e339D9B73b0245ad59e6a76BA9
Private Key: 0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d

Account 2: 0x3C44CdDdB6a900c6B3B723EB3F9a7D32E34E8Ef0
...and 18 more
```

**To add to MetaMask:**
1. MetaMask → Settings → Developer Settings
2. Toggle "Show Test Networks" (if needed)
3. Add Custom RPC Network:
   - **Network Name:** Hardhat Local
   - **RPC URL:** http://127.0.0.1:8545
   - **Chain ID:** 31337
   - **Currency:** ETH

Then import accounts using private keys above.

---

## 🐛 TROUBLESHOOTING

### Backend won't start

```bash
# Check if port 5000 is in use
netstat -ano | findstr :5000

# Kill process using port 5000
taskkill /PID <PID> /F

# Delete node_modules and reinstall
cd backend
rm -r node_modules
npm install
npm start
```

### MetaMask connection failed

```
Error: "Cannot read property 'request' of undefined"
```

**Solution:** 
- Ensure MetaMask extension is installed
- Refresh page (Ctrl+R)
- Check browser console for errors (F12 → Console tab)

### Hardhat network not responding

```
Error: "connect ECONNREFUSED 127.0.0.1:8545"
```

**Solution:**
- Hardhat network not running in Terminal 1
- Run: `cd blockchain && npm start`
- Wait for "HTTP and WebSocket JSON-RPC server" message

### MongoDB connection failed

```
Error: "connect ECONNREFUSED 127.0.0.1:27017"
```

**Solution:**
- MongoDB not running
- Start MongoDB: `mongod` (requires MongoDB installation)
- Or use MongoDB Atlas cloud connection

### Gas estimation fails

```
Error: "InvalidParamsRpcError: Invalid params"
```

**Solution:**
- Ensure account is connected (call `connectWallet()` first)
- Check if blockchain is running
- Verify contract address in `.env`

---

## 📈 VERIFY EVERYTHING WORKS

### Checklist:

- [ ] ✅ Hardhat network running (Terminal 1)
- [ ] ✅ Backend running on port 5000 (Terminal 2)
- [ ] ✅ Frontend running on port 5173 (Terminal 3)
- [ ] ✅ MongoDB connected (check Terminal 2 logs)
- [ ] ✅ MetaMask installed in browser
- [ ] ✅ MetaMask connected to http://127.0.0.1:8545
- [ ] ✅ Click "Connect Wallet" shows your address
- [ ] ✅ Can view wallet balance
- [ ] ✅ Can send test transaction
- [ ] ✅ Transaction appears in history

---

## 🎯 NEXT STEPS

After confirming all works:

1. **Explore the UI:**
   - Create a drug shipment
   - Track temperature logs
   - Verify on blockchain

2. **Test MetaMask Features:**
   - Sign messages
   - Switch networks
   - View gas estimates

3. **Backend Development:**
   - Add more smart contract methods
   - Integrate with IoT sensors
   - Add transaction webhooks

4. **Production Preparation:**
   - Switch to Polygon Testnet
   - Deploy smart contract to Https://testnet.polygonscan.com
   - Use production database

---

## 📞 SUPPORT

If issues persist:

1. Check **Terminal 2** (backend) for error logs
2. Open browser **DevTools** (F12 → Console)
3. Verify all three services are running
4. Check `.env` file for correct configuration
5. Ensure ports 5000, 5173, 8545 are not in use

---

**All blockchain transaction methods are ready! 🎉**

Your system now supports:
- ✅ MetaMask wallet connection
- ✅ Token transfers (ERC-20)
- ✅ Gas estimation
- ✅ Transaction tracking
- ✅ Multi-network support
- ✅ Signature verification

**Start now with Terminal 1!** 🚀
