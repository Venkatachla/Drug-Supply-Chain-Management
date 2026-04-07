# Blockchain-Based Drug Supply Chain Tracking System

A complete full-stack decentralized application for tracing and tracking pharmaceutical drugs across the supply chain using blockchain technology, smart contracts, and IoT sensors.

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [System Roles](#system-roles)
- [Features](#features)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [Deployment](#deployment)
- [API Documentation](#api-documentation)
- [Smart Contract](#smart-contract)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)

## 🎯 Overview

This system prevents counterfeit drugs by providing end-to-end traceability from manufacturer to patient using:
- **Smart Contracts**: Immutable drug batch records on Ethereum
- **Decentralized Storage**: IPFS for document storage
- **IoT Integration**: Temperature and humidity monitoring
- **Role-Based Access Control**: 6 distinct stakeholder roles
- **Blockchain Verification**: MetaMask wallet integration

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React.js)                       │
│  ┌──────────┬──────────┬──────────┬──────────┬──────────┐  │
│  │  Login   │Dashboards│ Verify   │  Charts  │  QR      │  │
│  │ Register │ by Role  │  Drugs   │ Monitor  │  Scan    │  │
│  └──────────┴──────────┴──────────┴──────────┴──────────┘  │
└─────────────────────┬───────────────────────────────────────┘
                      │ HTTPS / REST API
┌─────────────────────▼───────────────────────────────────────┐
│              Backend (Node.js + Express)                     │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Auth Service  │  Drug Service  │  IoT Service    │   │
│  │  JWT Token     │  Blockchain    │  Sensors        │   │
│  │  RBAC          │  IPFS Upload   │  Alerts         │   │
│  └─────────────────────────────────────────────────────┘   │
│                      │                                       │
│              ┌───────┼───────┐                              │
└──────────────┼───────┼───────┼──────────────────────────────┘
               │       │       │
        ┌──────▼──┐   │   ┌───▼──────┐
        │ MongoDB │   │   │  IPFS    │
        │ Database│   │   │  Storage │
        └─────────┘   │   └──────────┘
                      │
        ┌─────────────▼──────────────┐
        │   Ethereum Blockchain      │
        │  ┌──────────────────────┐  │
        │  │  Smart Contract      │  │
        │  │  DrugSupplyChain.sol │  │
        │  │  (Sepolia Testnet)   │  │
        │  └──────────────────────┘  │
        └────────────────────────────┘
```

## 💻 Tech Stack

### Smart Contract Layer
- **Language**: Solidity 0.8.20
- **Framework**: Hardhat 2.17.0
- **Network**: Ethereum Sepolia Testnet
- **Libraries**: OpenZeppelin (for RBAC patterns)

### Backend Layer
- **Runtime**: Node.js 18+
- **Framework**: Express.js 4.18
- **Database**: MongoDB
- **Authentication**: JWT (jsonwebtoken)
- **Blockchain**: Ethers.js 5.7.2
- **Storage**: IPFS (via ipfs-http-client)
- **QR Codes**: qrcode library

### Frontend Layer
- **Framework**: React.js 18
- **Routing**: React Router 6
- **Blockchain**: Ethers.js 5.7.2
- **Wallet**: MetaMask Extension
- **UI Library**: Tailwind CSS 3
- **Charts**: Recharts
- **QR Scanner**: html5-qrcode
- **Build Tool**: Vite
- **State Management**: React Context API, Zustand

## 👥 System Roles

1. **Supplier** (Role 0): Provides raw materials
2. **Manufacturer** (Role 1): Creates drug batches, generates QR codes
3. **Distributor** (Role 2): Transfers drugs across regions
4. **Pharmacy** (Role 3): Receives and dispenses drugs
5. **Regulator** (Role 4): Monitors all transactions, recalls drugs
6. **Patient** (Role 5): Verifies drug authenticity through QR code

## ✨ Features

### Authentication & Authorization
- ✅ JWT-based authentication
- ✅ Role-based access control (RBAC)
- ✅ MetaMask wallet integration
- ✅ Secure password hashing with bcrypt

### Drug Management
- ✅ Create and batch drug entries
- ✅ Generate unique QR codes for each batch
- ✅ Upload documents to IPFS
- ✅ Transfer ownership across supply chain
- ✅ Track complete transfer history on blockchain
- ✅ Recall drugs when necessary

### Verification & Tracking
- ✅ Verify drug authenticity via QR code or batch ID
- ✅ Check expiry dates and recall status
- ✅ View complete supply chain history
- ✅ IoT temperature monitoring
- ✅ Automatic alerts for temperature anomalies

### Dashboard Features
- ✅ Manufacturer: Create batches, manage inventory
- ✅ Distributor: Track shipments, transfer goods
- ✅ Pharmacy: Verify drugs, record sales
- ✅ Regulator: Monitor all transactions, audit logs
- ✅ Patient: Scan QR, verify authenticity
- ✅ Public: Verify drugs without authentication

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm
- MongoDB local or cloud (MongoDB Atlas)
- MetaMask browser extension
- Git

### Clone Repository
```bash
git clone https://github.com/yourusername/drug-supply-chain.git
cd drug-supply-chain
```

### Project Structure Setup
```
drug-supply-chain/
├── blockchain/          # Smart Contract
│   ├── contracts/
│   ├── scripts/
│   ├── test/
│   └── hardhat.config.js
├── backend/             # REST API
│   ├── src/
│   ├── package.json
│   └── .env
└── frontend/            # React App
    ├── src/
    ├── package.json
    └── .env
```

## 🔧 Configuration

### 1. Blockchain Configuration

```bash
cd blockchain

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Update .env with your values
INFURA_API_KEY=your_infura_key_here
PRIVATE_KEY=your_wallet_private_key
```

### 2. Backend Configuration

```bash
cd ../backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Update .env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/drugchain
JWT_SECRET=your_jwt_secret_key
CONTRACT_ADDRESS=0x5FbDB2315678afccb333f8a9c45b65d30061dde69
IPFS_API_URL=https://ipfs.infura.io:5001
NODE_ENV=development
PORT=5000
```

### 3. Frontend Configuration

```bash
cd ../frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Update .env
VITE_BACKEND_URL=http://localhost:5000
VITE_CONTRACT_ADDRESS=0x5FbDB2315678afccb333f8a9c45b65d30061dde69
VITE_NETWORK_ID=11155111
VITE_NETWORK_NAME=sepolia
VITE_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
```

## ▶️ Running the Application

### Local Development

#### 1. Start MongoDB
```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas (configured in .env)
```

#### 2. Deploy Smart Contract
```bash
cd blockchain

# Compile contract
npm run compile

# Test contract
npm run test

# Deploy to local Hardhat network
npm run compile
npx hardhat node

# In another terminal, deploy
npx hardhat run scripts/deploy.js
```

#### 3. Start Backend Server
```bash
cd backend

# Install dependencies
npm install

# Start development server
npm start

# API will be available at http://localhost:5000
```

#### 4. Start Frontend
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Navigate to http://localhost:3000
```

### Using Docker (Optional)

```bash
# Build backend image
cd backend
docker build -t drugchain-backend .
docker run -p 5000:5000 --env-file .env drugchain-backend

# In another terminal, build frontend image
cd frontend
docker build -t drugchain-frontend .
docker run -p 3000:3000 drugchain-frontend
```

## 🚀 Deployment

### Deploy Smart Contract to Sepolia Testnet

```bash
cd blockchain

# 1. Get testnet ETH
# Visit https://www.sepoliafaucet.com or https://fauceteth.komputing.org

# 2. Update .env with Sepolia RPC and private key
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=your_wallet_private_key

# 3. Deploy to Sepolia
npx hardhat run scripts/deploy.js --network sepolia

# 4. Verify contract (optional)
npx hardhat verify --network sepolia CONTRACT_ADDRESS "arg1" "arg2"
```

### Deploy Backend to Production (Heroku/Railway)

```bash
# Heroku Example
heroku create drugchain-backend
heroku config:set MONGODB_URI=your_mongodb_uri
heroku config:set JWT_SECRET=your_secret
git push heroku main

# Railway Example
railway up

# Render Example
# Connect GitHub repo to Render dashboard
```

### Deploy Frontend to Production (Vercel/Netlify)

```bash
# Vercel
npm install -g vercel
vercel

# Netlify
npm install -g netlify-cli
netlify deploy --prod

# GitHub Pages
npm run build
# Push dist folder to gh-pages branch
```

## 📚 API Documentation

### Authentication Endpoints

```
POST /api/auth/register
{
  "username": "manufacturer1",
  "email": "mfg@example.com",
  "fullName": "John Manufacturer",
  "organizationName": "Pharma Inc",
  "password": "secure_password",
  "role": 1
}

POST /api/auth/login
{
  "email": "mfg@example.com",
  "password": "secure_password"
}

GET /api/auth/profile
Authorization: Bearer {token}

POST /api/auth/verify-wallet
{
  "walletAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f9bEb1"
}
```

### Drug Endpoints

```
POST /api/drugs/create
{
  "drugName": "Aspirin",
  "batchNumber": "BATCH-001",
  "manufacturingDate": "2024-01-01",
  "expiryDate": "2026-01-01",
  "quantity": 1000
}

GET /api/drugs/:drugId
GET /api/drugs/verify/:drugId
POST /api/drugs/transfer
{
  "drugId": "batch123",
  "newOwner": "0x..."
}

GET /api/drugs/history/:drugId
POST /api/drugs/recall/:drugId
```

### IoT Endpoints

```
POST /api/iot/temperature/record
{
  "drugId": "batch123",
  "sensorId": "sensor001",
  "temperature": 5.2,
  "humidity": 45.5
}

GET /api/iot/temperature/history/:drugId
GET /api/iot/alerts
```

## 📋 Smart Contract Functions

```solidity
// User Management
registerUser(string memory _name, string memory _email, uint8 _role)
updateUserRole(address _user, uint8 _newRole)

// Drug Management
createDrugBatch(string memory _drugName, string memory _batchNumber, 
                uint256 _expiryDate, uint256 _quantity, string memory _ipfsHash)
transferDrugOwnership(uint256 _batchNumber, address _newOwner)
getDrugBatch(uint256 _batchNumber)
getDrugTransferHistory(uint256 _batchNumber)

// Verification
verifyDrug(uint256 _batchNumber)
recallDrug(uint256 _batchNumber)

// Querying
getManufacturerBatches(address _manufacturer)
```

## ✅ Testing

### Smart Contract Tests
```bash
cd blockchain
npm test

# Run specific test
npm test -- --grep "Drug Creation"

# With coverage
npm run test:coverage
```

### Backend Tests (if implemented)
```bash
cd backend
npm test
```

### Frontend Tests (if implemented)
```bash
cd frontend
npm test
```

## 🔐 Security Considerations

- ✅ Private keys stored in environment variables
- ✅ JWT tokens with expiration
- ✅ Role-based access control on all endpoints
- ✅ Input validation and sanitization
- ✅ HTTPS enforcement in production
- ✅ MongoDB index optimization for query security
- ✅ MetaMask for secure wallet transactions

## 🐛 Troubleshooting

### Smart Contract Issues

**"Contract not found at address"**
- Ensure contract is deployed to the network
- Check VITE_CONTRACT_ADDRESS in frontend .env
- Verify network ID matches (11155111 for Sepolia)

**"MetaMask network mismatch"**
- Switch MetaMask to Sepolia network
- Check VITE_NETWORK_ID in .env

### Backend Issues

**"Cannot connect to MongoDB"**
```bash
# Check connection string
# Verify database exists in MongoDB Atlas
# Check network access whitelist
```

**"Contract ABI loading failed"**
- Ensure contract artifact exists at correct path
- Verify ABI is properly formatted JSON

### Frontend Issues

**"Blank page or 404 errors"**
```bash
# Clear cache and rebuild
npm run build
npm run dev

# Check browser console for errors
# Verify backend is running on port 5000
```

**"Wallet connection fails"**
- Install MetaMask extension
- Ensure chainId matches (11155111)
- Check browser console for specific error

## 📞 Support

For issues and questions:
1. Check the troubleshooting section
2. Review GitHub Issues
3. Consult Ethereum and smart contract documentation
4. Check MetaMask docs for wallet integration

## 📄 License

MIT License - feel free to use this project

## 🙏 Acknowledgments

- Ethereum Foundation
- OpenZeppelin for secure patterns
- Hardhat for development framework
- React community for tools and libraries
- IPFS for decentralized storage

---

**Version**: 1.0.0  
**Last Updated**: February 2026  
**Status**: Production Ready ✅
#   D r u g - S u p p l y - C h a i n - M a n a g e m e n t  
 