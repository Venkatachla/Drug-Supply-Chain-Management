/**
 * PRODUCTION DEPLOYMENT GUIDE
 * Complete Drug Supply Chain System with Wallet Initialization
 * Every user gets ₹100 METMAK automatically on registration
 */

const deploymentGuide = `
# PRODUCTION DEPLOYMENT GUIDE

## System Architecture

### Components:
- **Backend**: Node.js Express server with wallet initialization
- **Blockchain**: Ethereum/Hardhat with METMAK token contract
- **Database**: MongoDB for user and transaction data
- **Frontend**: React with wallet integration
- **IPFS**: InterPlanetary File System for drug metadata
- **Redis**: Caching layer for performance

## Prerequisites

### System Requirements:
- Docker & Docker Compose (version 20.10+)
- Node.js 16+ (for local development)
- npm or yarn package manager
- Git for version control
- 4GB minimum RAM, 20GB disk space

### Environment Files:

Create \`.env.production\` in project root:

\`\`\`
# SERVER
NODE_ENV=production
PORT=5000
SERVER_URL=https://yourdomain.com

# DATABASE
MONGODB_URI=mongodb://mongodb:27017/drugchain
DB_NAME=drugchain_production

# BLOCKCHAIN
ETHEREUM_RPC_URL=https://rpc.ankr.com/polygon
BLOCKCHAIN_NETWORK=polygon
CONTRACT_ADDRESS=0x... # deployed METMAK contract
PRIVATE_KEY=0x... # deployment account private key
GAS_PRICE=50000000000 # 50 Gwei
GAS_LIMIT=5000000

# WALLET INITIALIZATION
INITIAL_BALANCE_RUPEES=100
INITIAL_BALANCE_WEI=100000000000000000000 # 100 * 10^18

# JWT & SECURITY
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_EXPIRE=7d
REFRESH_TOKEN_SECRET=your-refresh-secret-key-min-32-chars

# METAMASK
METAMASK_WALLET=0x0943215a4Dc2863deC1D06eec2BFA12DCc061e4E
METAMASK_RPC=https://rpc.ankr.com/polygon

# IPFS
IPFS_API_URL=http://ipfs:5001
IPFS_GATEWAY=https://gateway.pinata.cloud

# EMAIL
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@drugchain.com

# AWS (Optional)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
AWS_S3_BUCKET=drugchain-production

# REDIS
REDIS_URL=redis://redis:6379
REDIS_PASSWORD=redis-password

# LOGGING
LOG_LEVEL=info
LOG_FILE=logs/app.log

# SECURITY
RATE_LIMIT_WINDOW=15 # minutes
RATE_LIMIT_MAX_REQUESTS=100
ENABLE_HTTPS=true
SSL_CERT_PATH=/etc/ssl/certs/cert.pem
SSL_KEY_PATH=/etc/ssl/private/key.pem
\`\`\`

## Docker Deployment

### 1. Build Docker Images

\`\`\`bash
# Build backend image
docker build -t drugchain-backend:latest -f backend/Dockerfile .

# Build blockchain image
docker build -t drugchain-blockchain:latest -f blockchain/Dockerfile .

# Build frontend image
docker build -t drugchain-frontend:latest -f frontend/Dockerfile .
\`\`\`

### 2. Docker Compose Configuration

See: \`docker-compose.production.yml\`

\`\`\`bash
# Start all services
docker-compose -f docker-compose.production.yml up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f backend

# Stop services
docker-compose down
\`\`\`

### 3. One-Command Deployment

\`\`\`bash
# Full production deployment
./scripts/deploy-production.sh

# This script:
# 1. Validates environment variables
# 2. Builds Docker images
# 3. Creates/migrates database
# 4. Deploys smart contracts
# 5. Initializes system wallet
# 6. Runs test suite
# 7. Starts all services
\`\`\`

## Smart Contract Deployment

### 1. Deploy METMAK Token

\`\`\`bash
cd blockchain

# Configure hardhat.config.js with Polygon network
# Add to hardhat.config.js:
networks: {
  polygon: {
    url: process.env.ETHEREUM_RPC_URL,
    accounts: [process.env.PRIVATE_KEY],
    chainId: 137
  }
}

# Deploy
npx hardhat run scripts/deploy.js --network polygon

# Save deployed contract address to .env
export CONTRACT_ADDRESS=0x...
\`\`\`

### 2. Verify Contract on Polygon Scan

\`\`\`bash
npx hardhat verify --network polygon \\
  0x... \\ # Contract address
  0x... \\ # Treasury address
  --contract contracts/METMAK_Enhanced.sol:METMAK_Enhanced
\`\`\`

## Backend Setup

### 1. Initialize Database

\`\`\`bash
# Connect to MongoDB
mongosh mongodb://localhost:27017/drugchain

# Create indexes
db.users.createIndex({ email: 1 }, { unique: true })
db.users.createIndex({ 'wallet.primaryAddress': 1 })
db.drugs.createIndex({ batchNumber: 1 }, { unique: true })
db.transactions.createIndex({ txHash: 1 })
\`\`\`

### 2. Start Backend Service

\`\`\`bash
cd backend

# Install dependencies
npm install

# Run database migrations
npm run migrate

# Seed test data (optional)
npm run seed

# Start server
npm start

# Server should be accessible at http://localhost:5000
\`\`\`

## Testing

### Run Complete Test Suite

\`\`\`bash
# 1. Unit Tests (Smart Contracts)
cd blockchain
npx hardhat test
# Expected: 14+ tests pass, covering wallet initialization & ₹100 METMAK

# 2. Integration Tests (Backend)
cd backend
npm test -- integration.test.js
# Expected: Complete user registration → wallet → ₹100 initialization

# 3. Security Tests
npm test -- security.test.js
# Expected: All attack vectors prevented

# 4. Performance Tests
npm test -- performance.test.js
# Expected: 0.5+ transactions/second throughput

# 5. E2E Tests (Frontend)
cd frontend
npm run test:e2e
# Expected: UI workflows verified against blockchain
\`\`\`

## System Verification

### 1. Verify Wallet Initialization

\`\`\`bash
# Register a test user
curl -X POST http://localhost:5000/api/v1/auth/register \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "Test@123456",
    "role": "PHARMACY"
  }'

# Response should include:
# - wallet.address: 0x...
# - wallet.initialBalance: 100
# - wallet.currency: METMAK
# - token: jwt_token

# Verify blockchain balance
curl http://localhost:5000/api/v1/wallet/balance/0x... \\
  -H "Authorization: Bearer jwt_token"

# Response: { balance: 100, currency: "METMAK" }
\`\`\`

### 2. Verify MetaMask Integration

\`\`\`bash
# Test linking MetaMask wallet (0x0943...)
curl -X POST http://localhost:5000/api/v1/auth/connect-metamask \\
  -H "Content-Type: application/json" \\
  -d '{
    "email": "test@example.com",
    "walletAddress": "0x0943215a4Dc2863deC1D06eec2BFA12DCc061e4E",
    "signature": "0x..." # from MetaMask
  }'

# Verify ₹100 initialized on linked wallet
\`\`\`

### 3. Test Token Transfer

\`\`\`bash
# User 1 transfers 10 METMAK to User 2
curl -X POST http://localhost:5000/api/v1/wallet/transfer \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer token1" \\
  -d '{
    "from": "0x...",
    "to": "0x...",
    "amount": "10"
  }'

# Result:
# - User1: 100 - 10 - 0.3fee = 89.7 METMAK
# - User2: 100 + 9.7 = 109.7 METMAK
# - Treasury: 0.3 METMAK collected
\`\`\`

## Cloud Deployment (AWS)

### 1. Setup AWS Resources

\`\`\`bash
# Create EC2 instance (Ubuntu 22.04)
aws ec2 run-instances \\
  --image-id ami-0c55b159cbfafe1f0 \\
  --instance-type t3.large \\
  --key-name my-key \\
  --security-groups drugchain-prod

# Allocate Elastic IP
aws ec2 allocate-address --domain vpc

# Create RDS MongoDB
aws rds create-db-instance \\
  --db-instance-identifier drugchain-mongo \\
  --engine mongodb \\
  --db-instance-class db.t3.medium \\
  --allocated-storage 100

# Create S3 bucket for logs
aws s3 mb s3://drugchain-logs-prod \\
  --region us-east-1
\`\`\`

### 2. Deploy to EC2

\`\`\`bash
# SSH into EC2
ssh -i my-key.pem ubuntu@ec2-instance-ip

# Install Docker
sudo apt-get update
sudo apt-get install -y docker.io docker-compose

# Clone repository
git clone https://github.com/yourorg/drugchain.git
cd drugchain

# Copy production env
scp -i my-key.pem .env.production ubuntu@ec2-ip:/home/ubuntu/drugchain/

# Start services
sudo docker-compose -f docker-compose.production.yml up -d

# Verify
curl http://localhost:5000/api/v1/health
\`\`\`

## Monitoring & Logging

### 1. Setup ELK Stack (Elasticsearch, Logstash, Kibana)

\`\`\`bash
# Include in docker-compose.production.yml
services:
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.0.0
    environment:
      - discovery.type=single-node
    ports:
      - 9200:9200

  logstash:
    image: docker.elastic.co/logstash/logstash:8.0.0
    volumes:
      - ./config/logstash.conf:/usr/share/logstash/pipeline/logstash.conf

  kibana:
    image: docker.elastic.co/kibana/kibana:8.0.0
    ports:
      - 5601:5601
\`\`\`

### 2. Setup Health Monitoring

\`\`\`bash
# Health check endpoint
GET http://localhost:5000/api/v1/health

# Should return:
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00Z",
  "services": {
    "database": "connected",
    "blockchain": "connected",
    "cache": "connected"
  },
  "metrics": {
    "activeConnections": 125,
    "requestsPerSecond": 50,
    "averageResponseTime": 145
  }
}
\`\`\`

## Backup & Recovery

### 1. Automated Backups

\`\`\`bash
# Daily MongoDB backup
0 2 * * * mongodump --uri=mongodb://localhost:27017/drugchain --out=/backups/drugchain-\$(date +\\%Y\\%m\\%d)

# Weekly S3 sync
0 3 * * 0 aws s3 sync /backups s3://drugchain-backups/ --delete

# Monitor backup logs
tail -f /var/log/backup.log
\`\`\`

### 2. Disaster Recovery

\`\`\`bash
# Restore from backup
mongorestore --uri=mongodb://localhost:27017 /backups/drugchain-20240115

# Verify data integrity
db.users.count()
db.drugs.count()
db.transactions.count()
\`\`\`

## Security Hardening

### 1. SSL/TLS Configuration

\`\`\`bash
# Generate SSL certificate (Let's Encrypt)
sudo apt-get install -y certbot
sudo certbot certonly --standalone -d yourdomain.com

# Configure nginx reverse proxy
upstream backend {
  server backend:5000;
}

server {
  listen 443 ssl;
  server_name yourdomain.com;
  
  ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
  
  location / {
    proxy_pass http://backend;
    proxy_set_header Host $host;
  }
}
\`\`\`

### 2. Rate Limiting & DDoS Protection

\`\`\`bash
# nginx rate limiting
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=100r/m;

location /api/ {
  limit_req zone=api_limit burst=200 nodelay;
  proxy_pass http://backend;
}
\`\`\`

## Performance Optimization

### 1. Caching Strategy

\`\`\`bash
# Cache wallet details (TTL: 1 hour)
CACHE_KEY=wallet:\${address}
CACHE_TTL=3600

# Cache balance (TTL: 5 minutes)
CACHE_KEY=balance:\${address}
CACHE_TTL=300
\`\`\`

### 2. Database Indexing

\`\`\`javascript
// Ensure indexes exist
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ 'wallet.primaryAddress': 1 });
db.users.createIndex({ role: 1 });
db.transactions.createIndex({ from: 1, to: 1, createdAt: -1 });
db.drugs.createIndex({ batchNumber: 1 }, { unique: true });
\`\`\`

## Maintenance & Updates

### 1. Zero-Downtime Deployment

\`\`\`bash
# Blue-Green Deployment
# 1. Deploy new version to "green" environment
docker pull drugchain-backend:latest

# 2. Run health checks
curl http://green-instance:5000/api/v1/health

# 3. Switch traffic
aws elbv2 modify-listener-rule --target-group-arn arn:aws:... --targets Id=i-green

# 4. Resume health checks on prod
\`\`\`

### 2. Regular Updates

\`\`\`bash
# Update smart contract (new version)
npx hardhat run scripts/deploy-v2.js --network polygon

# Migrate data (if needed)
npm run migrate:latest

# Run smoke tests
npm run test:smoke
\`\`\`

## Success Criteria

✅ System fully operational
✅ Every registered user gets ₹100 METMAK
✅ Zero wallet initialization failures
✅ All tests passing (unit + integration + security + performance)
✅ API response time < 500ms
✅ Throughput > 50 req/sec
✅ Uptime > 99.95%
✅ Database backed up daily
✅ Real-time monitoring and alerting active
✅ Disaster recovery plan tested monthly

## Support & Contact

For production issues:
- Email: support@drugchain.com
- Slack: #drugchain-support
- Escalation: oncall@drugchain.com (24/7)

---
Generated: 2024-01-15
Version: 1.0.0
Production Ready: YES
`;

module.exports = deploymentGuide;
