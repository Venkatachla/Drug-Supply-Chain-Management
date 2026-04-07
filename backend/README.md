# Drug Supply Chain Backend API

Complete Node.js + Express backend for a blockchain-based drug supply chain tracking system.

## Features

- ✅ **User Authentication**: JWT-based authentication with role-based access control
- ✅ **MongoDB Integration**: Persistent data storage for users, drugs, and logs
- ✅ **Blockchain Integration**: Ethers.js integration with Ethereum smart contracts
- ✅ **IPFS Support**: Decentralized document storage and retrieval
- ✅ **QR Code Generation**: Generate and serve QR codes for drug batches
- ✅ **IoT Data**: Temperature and sensor log management
- ✅ **RESTful APIs**: Comprehensive endpoints for all supply chain operations
- ✅ **Error Handling**: Centralized error handling and logging
- ✅ **CORS Support**: Cross-origin resource sharing configured

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── db.js                    # MongoDB connection
│   │   └── blockchain.js            # Ethereum configuration
│   ├── controllers/
│   │   ├── authController.js        # Authentication logic
│   │   ├── drugController.js        # Drug operations
│   │   └── iotController.js         # IoT sensor data
│   ├── models/
│   │   ├── User.js                  # User schema
│   │   ├── Drug.js                  # Drug batch schema
│   │   └── TemperatureLog.js        # Temperature data schema
│   ├── routes/
│   │   ├── authRoutes.js            # Authentication endpoints
│   │   ├── drugRoutes.js            # Drug endpoints
│   │   └── iotRoutes.js             # IoT endpoints
│   ├── middleware/
│   │   └── authMiddleware.js        # Auth & authorization
│   ├── services/
│   │   ├── ipfsService.js           # IPFS operations
│   │   ├── blockchainService.js     # Blockchain interactions
│   │   └── qrService.js             # QR code generation
│   ├── utils/
│   │   └── helpers.js               # Utility functions
│   └── server.js                    # Express app setup
├── .env.example                     # Environment template
├── package.json                     # Dependencies
└── README.md                        # This file
```

## Installation

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- Ethereum testnet account (Sepolia)
- npm or yarn

### Setup

1. **Clone and navigate to backend:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create .env file:**
   ```bash
   cp .env.example .env
   ```

4. **Configure .env:**
   ```env
   # Server
   PORT=5000
   NODE_ENV=development

   # MongoDB
   MONGODB_URI=mongodb://localhost:27017/drug-supply-chain

   # JWT
   JWT_SECRET=your_secret_key_here
   JWT_EXPIRE=7d

   # Ethereum
   ETHEREUM_RPC_URL=http://127.0.0.1:8545
   CONTRACT_ADDRESS=0x...
   PRIVATE_KEY=0x...

   # CORS
   CORS_ORIGIN=http://localhost:3000
   ```

5. **Start MongoDB:**
   ```bash
   # If using local MongoDB
   mongod
   ```

6. **Start the server:**
   ```bash
   # Development
   npm run dev

   # Production
   npm start
   ```

Server runs on `http://localhost:5000`

## API Endpoints

### Authentication

**POST** `/api/auth/register`
- Register new user
- Body: `{ username, email, password, fullName, organizationName, role }`
- Returns: User data + JWT token

**POST** `/api/auth/login`
- Login user
- Body: `{ email, password }`
- Returns: User data + JWT token

**GET** `/api/auth/profile`
- Get current user profile
- Headers: `Authorization: Bearer <token>`
- Returns: User details

**PUT** `/api/auth/profile`
- Update user profile
- Headers: `Authorization: Bearer <token>`
- Body: `{ fullName, location, organizationName }`

**POST** `/api/auth/verify-wallet`
- Link blockchain wallet
- Headers: `Authorization: Bearer <token>`
- Body: `{ walletAddress }`

### Drug Management

**POST** `/api/drugs/create`
- Create drug batch (Manufacturer only)
- Headers: `Authorization: Bearer <token>`
- Body: `{ name, batchNumber, manufacturingDate, expiryDate, quantity, composition }`
- Returns: Drug data + QR code + blockchain transaction

**GET** `/api/drugs/:drugId`
- Get drug details
- Returns: Drug info from database and blockchain

**GET** `/api/drugs/verify/:drugId`
- Verify drug authenticity
- Returns: Verification status + drug details

**POST** `/api/drugs/transfer`
- Transfer drug ownership
- Headers: `Authorization: Bearer <token>`
- Body: `{ drugId, toAddress, location, notes }`
- Returns: Updated drug + transaction hash

**GET** `/api/drugs/manufacturer/drugs`
- Get manufacturer's drugs
- Headers: `Authorization: Bearer <token>`
- Returns: Array of manufacturer's drug batches

**POST** `/api/drugs/recall`
- Recall drug batch
- Headers: `Authorization: Bearer <token>`
- Body: `{ drugId, reason }`
- Returns: Updated drug + transaction hash

**GET** `/api/drugs/history/:drugId`
- Get transfer history
- Headers: `Authorization: Bearer <token>`
- Returns: Transfer records from blockchain

### IoT Sensor Data

**POST** `/api/iot/temperature/record`
- Record temperature reading
- Body: `{ drugId, batchNumber, sensorId, temperature, humidity, sensorLocation }`
- Returns: Temperature log + alert status

**GET** `/api/iot/temperature/history/:drugId`
- Get temperature history for drug
- Returns: Array of temperature logs + statistics

**GET** `/api/iot/temperature/latest/:drugId`
- Get latest temperature reading
- Returns: Latest temperature log

**GET** `/api/iot/alerts`
- Get all temperature alerts
- Headers: `Authorization: Bearer <token>`
- Returns: Array of alert records

**POST** `/api/iot/temperature/batch-import`
- Import bulk temperature readings
- Body: `{ readings: [ {...}, {...} ] }`
- Returns: Count of imported readings

## Authentication

All protected endpoints require JWT token in Authorization header:

```bash
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### User Roles

- **SUPPLIER**: Provide raw materials
- **MANUFACTURER**: Create drug batches
- **DISTRIBUTOR**: Transport and distribute
- **PHARMACY**: Dispense to patients
- **REGULATOR**: Monitor compliance
- **PATIENT**: Verify drugs (default)

## Database Models

### User Schema

```javascript
{
  username: String,
  email: String,
  password: String (hashed),
  fullName: String,
  organizationName: String,
  role: String (enum),
  walletAddress: String,
  isBlockchainVerified: Boolean,
  isActive: Boolean,
  lastLogin: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Drug Schema

```javascript
{
  drugId: Number,
  name: String,
  batchNumber: String,
  manufacturerId: ObjectId,
  quantity: Number,
  manufacturingDate: Date,
  expiryDate: Date,
  status: String,
  currentOwner: String,
  ipfsHash: String,
  transactionHash: String,
  isRecalled: Boolean,
  qrCode: String,
  transferHistory: Array,
  createdAt: Date
}
```

### TemperatureLog Schema

```javascript
{
  drugId: Number,
  batchNumber: String,
  sensorId: String,
  temperature: Number,
  humidity: Number,
  pressure: Number,
  isTemperatureAbnormal: Boolean,
  alertTriggered: Boolean,
  alertMessage: String,
  recordedAt: Date,
  createdAt: Date
}
```

## Blockchain Integration

### Supported Operations

- ✅ Create drug batch
- ✅ Transfer ownership
- ✅ Get drug details
- ✅ Verify authenticity
- ✅ Get transfer history
- ✅ Recall drugs
- ✅ Check recall status

### Configuration

Set in `.env`:

```env
ETHEREUM_RPC_URL=http://127.0.0.1:8545
CONTRACT_ADDRESS=0x...
PRIVATE_KEY=0x...
CONTRACT_ABI_PATH=../blockchain/artifacts/...
```

## IPFS Integration

### Document Upload

```javascript
const ipfsService = require('./services/ipfsService');

const result = await ipfsService.uploadToIPFS(filePath);
// Returns: { success, hash, gateway }
```

### Document Retrieval

```javascript
const data = await ipfsService.getFromIPFS(ipfsHash);
// Returns: { success, data }
```

## QR Code Generation

### Generate QR Code

```javascript
const qrService = require('./services/qrService');

const result = await qrService.generateQRCode(drugId, batchNumber);
// Returns: { success, qrCode (data URL), data }
```

### QR Code Data

QR code contains:
- Drug ID
- Batch Number
- Verification URL

## Error Handling

All error responses follow this format:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Error details (development only)"
}
```

Common HTTP Status Codes:
- `200`: Success
- `201`: Created
- `400`: Bad request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not found
- `500`: Server error

## Development

### Run in Development Mode

```bash
npm run dev
```

Uses Nodemon for auto-reload on file changes.

### Testing

```bash
npm test
```

## Production Deployment

### Environment Setup

```bash
NODE_ENV=production
```

### Build and Start

```bash
npm start
```

### Security Checklist

- [ ] Change JWT_SECRET
- [ ] Use environment-specific configs
- [ ] Enable HTTPS
- [ ] Set secure CORS origin
- [ ] Use secure MongoDB connection string
- [ ] Rotate private keys regularly
- [ ] Enable API rate limiting
- [ ] Use environment variables for sensitive data
- [ ] Enable request validation
- [ ] Set up monitoring and logging

## API Examples

### Register User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "manufacturer1",
    "email": "mfg@pharma.com",
    "password": "SecurePassword123",
    "fullName": "Pharma Inc",
    "organizationName": "Pharma Corporation",
    "role": "MANUFACTURER"
  }'
```

### Create Drug Batch

```bash
curl -X POST http://localhost:5000/api/drugs/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "name": "Aspirin",
    "batchNumber": "BATCH-001",
    "manufacturingDate": "2026-01-01",
    "expiryDate": "2028-01-01",
    "quantity": 1000,
    "composition": "500mg Acetylsalicylic Acid"
  }'
```

### Verify Drug

```bash
curl -X GET http://localhost:5000/api/drugs/verify/1 \
  -H "Authorization: Bearer <token>"
```

### Record Temperature

```bash
curl -X POST http://localhost:5000/api/iot/temperature/record \
  -H "Content-Type: application/json" \
  -d '{
    "drugId": 1,
    "batchNumber": "BATCH-001",
    "sensorId": "SENSOR-001",
    "temperature": 22.5,
    "humidity": 45,
    "sensorLocation": "Warehouse A",
    "minTemp": 15,
    "maxTemp": 25
  }'
```

## Troubleshooting

### MongoDB Connection Error

- Check MongoDB is running
- Verify MONGODB_URI in .env
- Check network connectivity

### Blockchain Connection Error

- Verify ETHEREUM_RPC_URL is correct
- Check contract address is valid
- Ensure private key has funds for gas

### IPFS Connection Error

- Verify IPFS daemon is running (`ipfs daemon`)
- Check IPFS_API_URL configuration
- Verify IPFS port accessibility

## Support

For issues or questions, refer to the main project README.

## License

MIT

---

**Status**: ✅ Production Ready  
**Version**: 1.0.0  
**Last Updated**: February 2026
