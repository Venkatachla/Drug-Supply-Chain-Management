# Complete API Reference - Drug Supply Chain System

## Overview

This API provides complete functionality for:
- **User Management** - Registration with automatic wallet creation
- **Wallet Operations** - ₹100 METMAK initialization, MetaMask linking
- **Token Transfer** - Transfer METMAK tokens with 3% transaction fee
- **Transaction History** - Track all wallet transactions on blockchain
- **Drug Management** - Record and track drugs through supply chain

### Base URL
```
Production: https://api.drugchain.com/api/v1
Development: http://localhost:5000/api/v1
```

### Authentication
All protected endpoints require JWT token in header:
```
Authorization: Bearer {jwt_token}
```

---

## Authentication Endpoints

### 1. User Registration with Auto Wallet Creation

**Endpoint:** `POST /auth/register`

**Description:** 
Register new user with automatic wallet creation and ₹100 METMAK initialization.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass@123",
  "role": "PHARMACY"
}
```

**Request Validation:**
- `name`: 2-100 characters
- `email`: Valid email format, must be unique
- `password`: Minimum 8 characters, must contain uppercase, lowercase, number, special char
- `role`: One of [MANUFACTURER, DISTRIBUTOR, PHARMACY, REGULATOR, PATIENT]

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "65a1b2c3d4e5f6g7h8i9j0k1",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "PHARMACY",
      "walletAddress": "0x1234abcd...",
      "createdAt": "2024-01-15T10:30:00Z"
    },
    "wallet": {
      "address": "0x1234abcd...",
      "initialBalance": 100,
      "currency": "METMAK",
      "rupeeEquivalent": "₹100",
      "initializedAt": "2024-01-15T10:30:01Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**
- `400 Bad Request` - Validation failed
- `409 Conflict` - Email already exists

**Curl Example:**
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass@123",
    "role": "PHARMACY"
  }'
```

---

### 2. User Login

**Endpoint:** `POST /auth/login`

**Description:** 
Authenticate user and receive JWT token with wallet info.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass@123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "65a1b2c3d4e5f6g7h8i9j0k1",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "PHARMACY",
      "walletAddress": "0x1234abcd..."
    },
    "wallet": {
      "address": "0x1234abcd...",
      "balance": 100,
      "currency": "METMAK",
      "status": "ACTIVE"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**
- `400 Bad Request` - Missing credentials
- `401 Unauthorized` - Invalid password
- `404 Not Found` - User doesn't exist

---

### 3. Connect MetaMask Wallet

**Endpoint:** `POST /auth/connect-metamask`

**Description:** 
Link existing MetaMask wallet to user account. Automatically initializes ₹100 if not already done.

**Request Body:**
```json
{
  "email": "john@example.com",
  "walletAddress": "0x0943215a4Dc2863deC1D06eec2BFA12DCc061e4E",
  "signature": "0x1d23c1895e439..."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "linkedWallet": "0x0943215a4Dc2863deC1D06eec2BFA12DCc061e4E",
    "initializedWithBalance": true,
    "balance": 100,
    "currency": "METMAK",
    "txHash": "0xabc123def456..."
  }
}
```

**How to Get Signature:**
```javascript
// In browser with MetaMask
const message = `Link wallet to account: ${userId}`;
const signature = await ethereum.request({
  method: 'personal_sign',
  params: [message, userAddress]
});
```

---

### 4. Get User Profile

**Endpoint:** `GET /auth/profile`

**Headers:** 
```
Authorization: Bearer {jwt_token}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "65a1b2c3d4e5f6g7h8i9j0k1",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "PHARMACY",
      "walletAddress": "0x1234abcd...",
      "createdAt": "2024-01-15T10:30:00Z",
      "lastLogin": "2024-01-15T14:45:30Z"
    },
    "wallet": {
      "address": "0x1234abcd...",
      "primaryAddress": "0x1234abcd...",
      "linkedAddress": "0x0943215a4Dc2863deC1D06eec2BFA12DCc061e4E",
      "balance": 95.3,
      "currency": "METMAK",
      "rupeeEquivalent": "₹95.30",
      "status": "ACTIVE",
      "initialBalanceInitialized": true,
      "initializedAt": "2024-01-15T10:30:01Z",
      "transactions": {
        "totalTransactions": 5,
        "totalVolume": 25.5,
        "averageTransactionValue": 5.1,
        "lastTransaction": "2024-01-15T14:30:00Z"
      }
    }
  }
}
```

**Curl Example:**
```bash
curl -X GET http://localhost:5000/api/v1/auth/profile \
  -H "Authorization: Bearer {jwt_token}"
```

---

## Wallet Endpoints

### 1. Create Wallet

**Endpoint:** `POST /wallet/create`

**Description:** 
Create new blockchain wallet for user (usually done automatically on registration).

**Request Body:**
```json
{
  "userId": "65a1b2c3d4e5f6g7h8i9j0k1",
  "email": "john@example.com"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "address": "0x1234abcd...",
    "publicKey": "0x...",
    "mnemonic": "(encrypted in production)",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

---

### 2. Initialize Wallet Balance (₹100 METMAK)

**Endpoint:** `POST /wallet/initialize`

**Description:** 
Initialize wallet with ₹100 METMAK tokens. Usually automatic on registration or MetaMask linking.

**Request Body:**
```json
{
  "walletAddress": "0x1234abcd..."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "address": "0x1234abcd...",
    "initialBalance": 100,
    "currency": "METMAK",
    "rupeeEquivalent": "₹100",
    "txHash": "0xabc123def456...",
    "blockNumber": 12345678
  }
}
```

---

### 3. Get Wallet Details

**Endpoint:** `GET /wallet/details/{address}`

**Headers:** 
```
Authorization: Bearer {jwt_token}
```

**Parameters:**
- `address` (path): Wallet address (0x format)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "address": "0x1234abcd...",
    "balance": 100,
    "balanceInWei": "100000000000000000000",
    "currency": "METMAK",
    "rupeeEquivalent": "₹100",
    "status": "ACTIVE",
    "isBlacklisted": false,
    "initialBalanceInitialized": true,
    "initializedAt": "2024-01-15T10:30:01Z",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

**Curl Example:**
```bash
curl -X GET http://localhost:5000/api/v1/wallet/details/0x1234abcd... \
  -H "Authorization: Bearer {jwt_token}"
```

---

### 4. Check Wallet Balance

**Endpoint:** `GET /wallet/balance/{address}`

**Headers:** 
```
Authorization: Bearer {jwt_token}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "address": "0x1234abcd...",
    "balance": 95.3,
    "currency": "METMAK",
    "rupeeEquivalent": "₹95.30"
  }
}
```

---

### 5. Verify Initial Balance (₹100)

**Endpoint:** `GET /wallet/verify/{address}`

**Headers:** 
```
Authorization: Bearer {jwt_token}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "address": "0x1234abcd...",
    "verified": true,
    "initialBalance": 100,
    "currentBalance": 95.3,
    "spentAmount": 4.7,
    "isInitialized": true
  }
}
```

---

### 6. Link MetaMask Wallet to Account

**Endpoint:** `POST /wallet/link-metamask`

**Headers:** 
```
Authorization: Bearer {jwt_token}
```

**Request Body:**
```json
{
  "walletAddress": "0x0943215a4Dc2863deC1D06eec2BFA12DCc061e4E",
  "signature": "0x1d23c1895e439..."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "linkedWallet": "0x0943215a4Dc2863deC1D06eec2BFA12DCc061e4E",
    "initialBalance": 100,
    "currentBalance": 100,
    "txHash": "0xabc123def456...",
    "message": "MetaMask wallet linked and initialized successfully"
  }
}
```

---

### 7. Get All Wallets (Admin Only)

**Endpoint:** `GET /wallet/all`

**Headers:** 
```
Authorization: Bearer {jwt_token}
```

**Query Parameters:**
- `limit` (optional): Max results (default: 50)
- `offset` (optional): Results offset (default: 0)
- `status` (optional): Filter by status (ACTIVE, INACTIVE, SUSPENDED)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "total": 1250,
    "limit": 50,
    "offset": 0,
    "wallets": [
      {
        "address": "0x1234abcd...",
        "balance": 95.3,
        "status": "ACTIVE",
        "initialBalanceInitialized": true,
        "owner": "user@example.com",
        "createdAt": "2024-01-15T10:30:00Z"
      }
    ]
  }
}
```

---

## Token Transfer Endpoints

### 1. Transfer METMAK Tokens

**Endpoint:** `POST /wallet/transfer`

**Headers:** 
```
Authorization: Bearer {jwt_token}
```

**Request Body:**
```json
{
  "from": "0x1234abcd...",
  "to": "0xabcd1234...",
  "amount": "10"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "txHash": "0xabc123def456...",
    "from": "0x1234abcd...",
    "to": "0xabcd1234...",
    "amount": 10,
    "fee": 0.3,
    "netAmount": 9.7,
    "feePercentage": 3,
    "blockNumber": 12345678,
    "status": "success",
    "timestamp": "2024-01-15T14:45:30Z"
  }
}
```

**Error Responses:**
- `400 Bad Request` - Invalid amount or address
- `402 Payment Required` - Insufficient balance (including fees)
- `403 Forbidden` - Wallet blacklisted

**Example: User 1 transfers 10 METMAK to User 2:**
```
Initial:
  User 1: 100 METMAK
  User 2: 100 METMAK

Transfer 10 METMAK:
  Fee: 10 × 3% = 0.3 METMAK
  Net received: 10 - 0.3 = 9.7 METMAK

After:
  User 1: 100 - 10 - 0.3 = 89.7 METMAK
  User 2: 100 + 9.7 = 109.7 METMAK
  Treasury: +0.3 METMAK
```

**Curl Example:**
```bash
curl -X POST http://localhost:5000/api/v1/wallet/transfer \
  -H "Authorization: Bearer {jwt_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "0x1234abcd...",
    "to": "0xabcd1234...",
    "amount": "10"
  }'
```

---

### 2. Get Transaction History

**Endpoint:** `GET /wallet/transactions/{address}`

**Headers:** 
```
Authorization: Bearer {jwt_token}
```

**Query Parameters:**
- `limit` (optional): Max results (default: 50, max: 100)
- `offset` (optional): Results offset (default: 0)
- `type` (optional): Filter by type (TRANSFER, INITIALIZE, RECEIVE)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "address": "0x1234abcd...",
    "total": 15,
    "limit": 50,
    "offset": 0,
    "transactions": [
      {
        "txHash": "0xabc123def456...",
        "type": "INITIALIZE",
        "from": "SYSTEM",
        "to": "0x1234abcd...",
        "amount": 100,
        "fee": 0,
        "status": "success",
        "timestamp": "2024-01-15T10:30:01Z",
        "blockNumber": 12345600
      },
      {
        "txHash": "0x789xyz111...",
        "type": "TRANSFER",
        "from": "0x1234abcd...",
        "to": "0xabcd1234...",
        "amount": 10,
        "fee": 0.3,
        "status": "success",
        "timestamp": "2024-01-15T14:45:30Z",
        "blockNumber": 12345678
      }
    ]
  }
}
```

**Curl Example:**
```bash
curl -X GET 'http://localhost:5000/api/v1/wallet/transactions/0x1234abcd...?limit=50&type=TRANSFER' \
  -H "Authorization: Bearer {jwt_token}"
```

---

## Drug Management Endpoints

### 1. Create Drug Batch

**Endpoint:** `POST /drug/create-batch`

**Headers:** 
```
Authorization: Bearer {jwt_token}
```

**Request Body:**
```json
{
  "name": "Aspirin 500mg",
  "batchNumber": "ASP-2024-001",
  "quantity": 1000,
  "manufacturingDate": "2024-01-10",
  "expiryDate": "2025-01-10",
  "price": 5.50,
  "storageTemperature": "15-25°C",
  "notes": "Batch manufactured at facility A"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "drugId": "b5c2d3e4f5g6h7i8j9k0l1m2",
    "batchNumber": "ASP-2024-001",
    "txHash": "0xabc123def456...",
    "recorded": true,
    "message": "Drug batch recorded on blockchain"
  }
}
```

---

### 2. Get Drug Details

**Endpoint:** `GET /drug/{batchNumber}`

**Headers:** 
```
Authorization: Bearer {jwt_token}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "drugId": "b5c2d3e4f5g6h7i8j9k0l1m2",
    "name": "Aspirin 500mg",
    "batchNumber": "ASP-2024-001",
    "quantity": 1000,
    "manufacturingDate": "2024-01-10",
    "expiryDate": "2025-01-10",
    "manufacturer": "John Doe (MANUFACTURER)",
    "status": "ACTIVE",
    "supplyChain": [
      {
        "actor": "Manufacturer",
        "timestamp": "2024-01-10T08:00:00Z",
        "action": "MANUFACTURED",
        "location": "Manufacturing Facility A"
      },
      {
        "actor": "Distributor",
        "timestamp": "2024-01-12T10:30:00Z",
        "action": "RECEIVED",
        "location": "Distribution Center"
      }
    ]
  }
}
```

---

## Health & Status Endpoints

### 1. System Health Check

**Endpoint:** `GET /health`

**Response (200 OK):**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T14:45:30Z",
  "services": {
    "database": "connected",
    "blockchain": "connected",
    "cache": "connected",
    "ipfs": "connected"
  },
  "metrics": {
    "activeConnections": 125,
    "requestsPerSecond": 50,
    "averageResponseTime": 145,
    "totalUsers": 1250,
    "totalWalletsInitialized": 1250,
    "totalTokensDistributed": 125000
  }
}
```

---

## Error Responses

### Standard Error Format

```json
{
  "success": false,
  "error": "Error description",
  "code": "ERROR_CODE",
  "details": {
    "field": "Field-specific error"
  }
}
```

### Common Error Codes

| Status | Code | Meaning |
|--------|------|---------|
| 400 | VALIDATION_ERROR | Input validation failed |
| 401 | UNAUTHORIZED | Missing or invalid JWT token |
| 402 | INSUFFICIENT_BALANCE | Not enough METMAK tokens |
| 403 | FORBIDDEN | Access denied |
| 404 | NOT_FOUND | Resource not found |
| 409 | CONFLICT | Resource already exists (e.g., email) |
| 429 | RATE_LIMITED | Too many requests |
| 500 | INTERNAL_ERROR | Server error |

---

## Rate Limiting

- **Standard limit:** 100 requests per 15 minutes per IP
- **Authentication endpoints:** 20 requests per 15 minutes
- **Transfer endpoints:** 50 requests per 15 minutes

Response headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1705333530
```

---

## Pagination

All list endpoints support pagination:

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Results per page (default: 50, max: 100)
- `sort`: Sort field with direction (e.g., "-createdAt")

**Response Format:**
```json
{
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 1250,
    "pages": 25
  }
}
```

---

## Support & Status

- **API Status Page:** https://status.drugchain.com
- **Documentation:** https://docs.drugchain.com
- **Support Email:** api-support@drugchain.com
- **Report Issues:** https://github.com/drugchain/api/issues

---

**Last Updated:** 2024-01-15  
**API Version:** 1.0.0  
**Status:** Production Ready ✓
