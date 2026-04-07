# 🔌 BLOCKCHAIN & WALLET API ENDPOINTS

Complete API reference for all blockchain and wallet transaction features.

---

## 📊 BASE URL

```
http://localhost:5000/api/v1
```

---

## 💰 WALLET & TRANSACTION ENDPOINTS

### 1. Get Account Balance

**GET** `/blockchain/balance/:address`

Get token balance for any wallet address.

**Example:**
```bash
curl http://localhost:5000/api/v1/blockchain/balance/0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
```

**Response:**
```json
{
  "success": true,
  "address": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
  "balance": "1000.50",
  "unit": "METMAK"
}
```

---

### 2. Get ETH Balance

**GET** `/blockchain/eth-balance/:address`

Get native ETH balance for an address.

**Example:**
```bash
curl http://localhost:5000/api/v1/blockchain/eth-balance/0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
```

**Response:**
```json
{
  "success": true,
  "address": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
  "balance": "10000.0",
  "unit": "ETH"
}
```

---

### 3. Transfer Tokens

**POST** `/transactions/transfer`

Send ERC-20 tokens to another address.

**Request Body:**
```json
{
  "toAddress": "0xC5c8b0b923eB3a3f8B927eeeD5249F39e496a58d",
  "amount": "50",
  "signature": "0x..." (optional - for verification)
}
```

**Example:**
```bash
curl -X POST http://localhost:5000/api/v1/transactions/transfer \
  -H "Content-Type: application/json" \
  -d '{
    "toAddress": "0xC5c8b0b923eB3a3f8B927eeeD5249F39e496a58d",
    "amount": "50"
  }'
```

**Response:**
```json
{
  "success": true,
  "txHash": "0xabcd1234...",
  "from": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
  "to": "0xC5c8b0b923eB3a3f8B927eeeD5249F39e496a58d",
  "amount": "50",
  "status": "confirmed",
  "blockNumber": 123
}
```

---

### 4. Get Transaction Receipt

**GET** `/transactions/receipt/:txHash`

Get the status and details of a transaction.

**Example:**
```bash
curl http://localhost:5000/api/v1/transactions/receipt/0xabcd1234...
```

**Response:**
```json
{
  "success": true,
  "txHash": "0xabcd1234...",
  "blockNumber": 123,
  "gasUsed": "21000",
  "status": "success",
  "from": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
  "to": "0xC5c8b0b923eB3a3f8B927eeeD5249F39e496a58d",
  "value": "50"
}
```

---

## 🔐 METAMASK & SIGNATURE ENDPOINTS

### 5. Verify MetaMask Signature

**POST** `/wallet/verify-signature`

Verify a message signed by MetaMask.

**Request Body:**
```json
{
  "message": "Login to drug supply chain",
  "signature": "0x...",
  "address": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"
}
```

**Example:**
```bash
curl -X POST http://localhost:5000/api/v1/wallet/verify-signature \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Login to drug supply chain",
    "signature": "0x...",
    "address": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"
  }'
```

**Response:**
```json
{
  "success": true,
  "valid": true,
  "message": "Login to drug supply chain",
  "signer": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"
}
```

---

### 6. Sign Transaction

**POST** `/wallet/sign-transaction`

Sign a transaction with the backend private key (for backend-initiated txs).

**Request Body:**
```json
{
  "toAddress": "0xC5c8b0b923eB3a3f8B927eeeD5249F39e496a58d",
  "amount": "100",
  "nonce": 5
}
```

**Response:**
```json
{
  "success": true,
  "signedTx": "0x...",
  "hash": "0x...",
  "ready": true
}
```

---

## ⛽ GAS PRICE & ESTIMATION ENDPOINTS

### 7. Get Current Gas Price

**GET** `/blockchain/gas-price`

Get current network gas price in Gwei.

**Example:**
```bash
curl http://localhost:5000/api/v1/blockchain/gas-price
```

**Response:**
```json
{
  "success": true,
  "gasPrice": "20.5",
  "unit": "Gwei",
  "estimated_tx_cost": "0.00043"
}
```

---

### 8. Estimate Gas for Transfer

**POST** `/transactions/estimate-gas`

Estimate gas needed for a token transfer.

**Request Body:**
```json
{
  "toAddress": "0xC5c8b0b923eB3a3f8B927eeeD5249F39e496a58d",
  "amount": "50"
}
```

**Example:**
```bash
curl -X POST http://localhost:5000/api/v1/transactions/estimate-gas \
  -H "Content-Type: application/json" \
  -d '{
    "toAddress": "0xC5c8b0b923eB3a3f8B927eeeD5249F39e496a58d",
    "amount": "50"
  }'
```

**Response:**
```json
{
  "success": true,
  "gasEstimate": "65000",
  "gasCostEth": "0.00143",
  "gasCostUsd": "2.86"
}
```

---

## 🌐 NETWORK ENDPOINTS

### 9. Get Network Information

**GET** `/blockchain/network`

Get current blockchain network details.

**Example:**
```bash
curl http://localhost:5000/api/v1/blockchain/network
```

**Response:**
```json
{
  "success": true,
  "chainId": 31337,
  "chainName": "hardhat",
  "rpcUrl": "http://127.0.0.1:8545",
  "blockNumber": 150,
  "gasPrice": "1"
}
```

---

### 10. Get Connected Account

**GET** `/wallet/account`

Get the currently connected MetaMask account.

**Example:**
```bash
curl http://localhost:5000/api/v1/wallet/account
```

**Response:**
```json
{
  "success": true,
  "account": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
  "connected": true,
  "balance": "1000.50"
}
```

---

## 📜 SMART CONTRACT ENDPOINTS

### 11. Call Contract Read Method

**POST** `/contract/read`

Call a read-only contract method (no gas charged).

**Request Body:**
```json
{
  "method": "balanceOf",
  "params": ["0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"]
}
```

**Response:**
```json
{
  "success": true,
  "method": "balanceOf",
  "result": "1000000000000000000"
}
```

---

### 12. Execute Contract Method

**POST** `/contract/write`

Execute a contract method that changes state (gas charged).

**Request Body:**
```json
{
  "method": "transfer",
  "params": ["0xC5c8b0b923eB3a3f8B927eeeD5249F39e496a58d", "1000000000000000000"]
}
```

**Response:**
```json
{
  "success": true,
  "method": "transfer",
  "txHash": "0xabcd1234...",
  "status": "confirmed"
}
```

---

## 🔗 TRANSACTION HISTORY

### 13. Get Transaction History

**GET** `/transactions/history?limit=10&address=0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`

Get transaction history for an address.

**Query Parameters:**
- `limit` (optional): Number of transactions (default: 10)
- `address` (optional): Wallet address to filter by

**Example:**
```bash
curl "http://localhost:5000/api/v1/transactions/history?limit=20&address=0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"
```

**Response:**
```json
{
  "success": true,
  "transactions": [
    {
      "hash": "0xabcd1234...",
      "from": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
      "to": "0xC5c8b0b923eB3a3f8B927eeeD5249F39e496a58d",
      "value": "50",
      "gasPrice": "20",
      "blockNumber": 150,
      "timestamp": "2024-04-20T10:30:00Z"
    }
  ],
  "total": 1
}
```

---

## 🚨 ERROR RESPONSES

All endpoints return errors in this format:

```json
{
  "success": false,
  "error": "Error message"
}
```

**Common Errors:**

| Error | Cause | Solution |
|-------|-------|----------|
| "Ethereum not available" | MetaMask not installed | Install MetaMask extension |
| "Insufficient balance" | Not enough tokens | Request more tokens |
| "connect ECONNREFUSED" | Blockchain not running | Start Hardhat: `npm start` |
| "Contract not initialized" | Missing CONTRACT_ADDRESS | Check .env file |
| "Invalid address format" | Address not 0x... format | Use valid Ethereum address |

---

## 🔌 INTEGRATION EXAMPLES

### Example 1: React Component - Transfer Tokens

```javascript
import useMetaMask from '../hooks/useMetaMask';

function TransferComponent() {
  const { account, connectWallet, sendEthTransaction, loading } = useMetaMask();

  const handleTransfer = async () => {
    const result = await sendEthTransaction('0xC5c8b0b923eB3a3f8B927eeeD5249F39e496a58d', '50');
    if (result.success) {
      console.log('✓ Transaction confirmed:', result.txHash);
    }
  };

  return (
    <div>
      {!account ? (
        <button onClick={connectWallet}>Connect Wallet</button>
      ) : (
        <>
          <p>Connected: {account}</p>
          <button onClick={handleTransfer} disabled={loading}>
            {loading ? 'Transferring...' : 'Transfer 50 Tokens'}
          </button>
        </>
      )}
    </div>
  );
}
```

### Example 2: Node.js Backend - Call API

```javascript
const fetch = require('node-fetch');

async function getBalance(address) {
  const response = await fetch(
    `http://localhost:5000/api/v1/blockchain/balance/${address}`
  );
  const data = await response.json();
  console.log('Balance:', data.balance, data.unit);
}

getBalance('0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266');
```

### Example 3: cURL - Estimate Gas

```bash
curl -X POST http://localhost:5000/api/v1/transactions/estimate-gas \
  -H "Content-Type: application/json" \
  -d '{
    "toAddress": "0xC5c8b0b923eB3a3f8B927eeeD5249F39e496a58d",
    "amount": "100"
  }' | jq '.gasCostEth'
```

---

## 📋 QUICK REFERENCE

| Task | Endpoint | Method |
|------|----------|--------|
| Get balance | `/blockchain/balance/:address` | GET |
| Send tokens | `/transactions/transfer` | POST |
| Check tx status | `/transactions/receipt/:txHash` | GET |
| Verify signature | `/wallet/verify-signature` | POST |
| Gas estimate | `/transactions/estimate-gas` | POST |
| Gas price | `/blockchain/gas-price` | GET |
| Network info | `/blockchain/network` | GET |
| Tx history | `/transactions/history` | GET |

---

**All endpoints ready to use! Start the backend with `npm start` 🚀**
