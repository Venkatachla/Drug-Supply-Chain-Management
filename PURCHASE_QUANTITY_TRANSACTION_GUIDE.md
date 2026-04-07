# Drug Purchase Quantity & Transaction Block Guide

## Issue Fixed ✅
**Problem:** When purchasing 10 units from a 50-unit batch, the system showed 50 units instead of 10.

**Solution:** Implemented proper quantity tracking with blockchain transaction verification.

---

## How to Purchase Drugs with Correct Quantity

### Updated Purchase API
When a Distributor purchases drugs, they now need to specify `quantityPurchased`:

```bash
POST /api/v1/drug/transfer
Content-Type: application/json
Authorization: Bearer <token>

{
  "drugId": 123456,
  "toAddress": "0xDistributorWalletAddress",
  "location": "Distributor Warehouse, City",
  "notes": "Purchase for local inventory",
  "quantityPurchased": 10
}
```

### Response with Transaction Details
```json
{
  "success": true,
  "message": "Drug purchased successfully",
  "data": {
    "transactionHash": "0x1a2b3c4d5e6f7g8h9i0j...",
    "blockNumber": 2,
    "quantity": 10,
    "remainingQuantity": 40,
    "purchase": {
      "_id": "abc123...",
      "transactionId": "1A2B3C4D5E6F",
      "drugName": "dolo 650",
      "batchNumber": "Batch 650",
      "quantityPurchased": 10,
      "quantityRemaining": 40,
      "sellerId": "manufacturer_id",
      "sellerName": "ABC Pharma",
      "buyerId": "distributor_id",
      "buyerName": "Your Distributor",
      "blockchainTransactionHash": "0x1a2b3c4d5e6f7g8h9i0j...",
      "blockNumber": 2,
      "createdAt": "2026-04-06T10:30:00.000Z"
    },
    "blockchainExplorer": "Block: 2, TX: 0x1a2b3c4d5e6f7g8h9i0j..."
  }
}
```

---

## Where to Find Transaction Block Details

### For Your Teacher - Three Ways:

#### 1️⃣ View Your Purchase History
**Endpoint:** `GET /api/v1/drug/purchase/history`

```bash
curl -H "Authorization: Bearer <your-token>" \
  http://localhost:5000/api/v1/drug/purchase/history
```

**Response shows:**
- All drugs you've purchased
- Quantity purchased vs. remaining
- Transaction hash and block number
- Date of purchase

#### 2️⃣ Get Transaction Block Details
**Endpoint:** `GET /api/v1/drug/transaction/details?transactionHash=<hash>` or `?blockNumber=<number>`

**Option A - By Transaction Hash:**
```bash
curl -H "Authorization: Bearer <your-token>" \
  "http://localhost:5000/api/v1/drug/transaction/details?transactionHash=0x1a2b3c4d5e6f7g8h9i0j..."
```

**Option B - By Block Number:**
```bash
curl -H "Authorization: Bearer <your-token>" \
  "http://localhost:5000/api/v1/drug/transaction/details?blockNumber=2"
```

#### 3️⃣ Full Transaction Verification Response

The response includes:
```json
{
  "success": true,
  "data": {
    "transactionId": "1A2B3C4D5E6F",
    "transactionHash": "0x1a2b3c4d5e6f7g8h9i0j...",
    "blockNumber": 2,
    
    "drug": {
      "name": "dolo 650",
      "batchNumber": "Batch 650",
      "drugId": 123456,
      "manufacturingDate": "2026-03-01",
      "expiryDate": "2027-03-01"
    },
    
    "purchase": {
      "quantityPurchased": 10,
      "quantityRemaining": 40,
      "date": "2026-04-06T10:30:00.000Z",
      "location": "Distributor Warehouse, City"
    },
    
    "buyer": {
      "name": "My Distributor",
      "address": "0xDistributorWalletAddress",
      "role": "DISTRIBUTOR",
      "email": "distributor@example.com"
    },
    
    "seller": {
      "name": "ABC Pharma",
      "address": "0xManufacturerWalletAddress",
      "role": "MANUFACTURER",
      "email": "manufacturer@example.com"
    },
    
    "blockchainDetails": {
      "transactionHash": "0x1a2b3c4d5e6f7g8h9i0j...",
      "blockNumber": 2,
      "gasUsed": 150000,
      "blockTimestamp": "2026-04-06T10:30:00Z",
      "status": "COMPLETED"
    },
    
    "verificationInfo": "✅ Drug Purchase Verified\n- Transaction Hash: 0x...\n- Block Number: 2\n- Drug: dolo 650\n- Quantity Purchased: 10 units\n- Quantity Remaining: 40 units\n..."
  }
}
```

---

## How to Show Teacher Your Proof

### Screenshot Evidence Points

1. **Transaction ID:** Shows unique identifier for this purchase
2. **Block Number:** Proof it's recorded on blockchain (Block 2, 3, 4, etc.)
3. **Transaction Hash:** Unique blockchain signature
4. **Quantity Purchased:** Shows you bought 10 units (not 50!)
5. **Quantity Remaining:** Shows 40 units left in batch (50 - 10 = 40)
6. **Buyer/Seller:** Shows who sold to whom
7. **Date/Time:** When the purchase happened

### Proof Document Format

```
PURCHASE VERIFICATION REPORT
============================

Purchase Transaction ID: 1A2B3C4D5E6F
Blockchain Block Number: 2
Transaction Hash: 0x1a2b3c4d5e6f7g8h9i0j...

DRUG DETAILS:
- Name: dolo 650
- Batch: Batch 650
- Manufacturing Date: 2026-03-01
- Expiry Date: 2027-03-01

QUANTITY VERIFICATION:
✅ Purchased: 10 units
✅ Remaining in Batch: 40 units
✅ Total Batch Size: 50 units
✅ Calculation: 50 - 10 = 40 ✓ CORRECT

PARTIES:
- Seller: ABC Pharma (Manufacturer)
- Buyer: My Distributor (You)
- Date: 2026-04-06 10:30:00 UTC

BLOCKCHAIN VERIFICATION:
- Status: COMPLETED
- Block Number: 2
- Gas Used: 150000
- Chain ID: 31337
```

---

## Database Schema (Technical Support)

### New DrugPurchase Model
```javascript
{
  transactionId: String,           // Unique ID
  drugId: Number,                  // Drug reference
  batchNumber: String,             // Batch reference
  quantityPurchased: Number,       // ✅ UNITS ACTUALLY BOUGHT
  quantityRemaining: Number,       // ✅ UNITS STILL AVAILABLE
  blockchainTransactionHash: String,  // ✅ BLOCKCHAIN PROOF
  blockNumber: Number,             // ✅ WHICH BLOCK
  buyerId: ObjectId,               // Who bought
  sellerId: ObjectId,              // Who sold
  createdAt: Date,                 // When purchased
  status: String                   // COMPLETED/PENDING/FAILED
}
```

---

## API Endpoints Summary

| Endpoint | Method | Purpose | Auth |
|----------|--------|---------|------|
| `/drug/transfer` | POST | Purchase drugs (with quantity) | Required |
| `/drug/purchase/history` | GET | View your purchase history | Required |
| `/drug/transaction/details` | GET | Get specific transaction details | Required |

---

## Quick Reference for Teacher

### To Verify a Purchase:

```bash
# Step 1: Get your purchase history
curl -H "Authorization: Bearer <token>" \
  http://localhost:5000/api/v1/drug/purchase/history

# Step 2: Copy the transactionHash from the response

# Step 3: Get full verification details
curl -H "Authorization: Bearer <token>" \
  "http://localhost:5000/api/v1/drug/transaction/details?transactionHash=<PASTE_HASH_HERE>"
```

### What Teacher Will See:
- ✅ Exact quantity purchased (10, not 50!)
- ✅ Blockchain block number
- ✅ Transaction hash proof
- ✅ Quantity remaining confirmation
- ✅ All parties involved
- ✅ Timestamp

---

## Issue Resolution

**Before Fix:**
```
Purchased 10 units → Shows 50 units ❌
```

**After Fix:**
```
Purchased 10 units 
├── Blockchain Transaction: Block 2, 0x1a2b...
├── Inventory: Purchased = 10 ✅
├── Remaining: 50 - 10 = 40 ✅
└── Transaction Hash: 0x1a2b... ✓ VERIFIED
```

---

## Support

For questions about your purchases, provide your teacher with:
1. Your purchase transaction ID
2. Block number
3. Transaction hash
4. Link to this guide

All data is cryptographically verified on the blockchain! 🔐
