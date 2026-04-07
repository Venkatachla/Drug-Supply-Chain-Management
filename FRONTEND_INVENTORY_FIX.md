# Frontend: Display Correct Inventory Quantity

## Frontend Component Fix

The issue you saw in the Distributor Dashboard showing "50 units" instead of "10 units" is because the UI is currently displaying the **original batch quantity**, not the **purchased quantity**.

---

## Solution: Update Inventory Display Component

### Current Flow (Wrong)
```
My Inventory Display:
  ↓
  Gets Drug records from MongoDB
  ↓
  Shows: quantity = 50 (entire batch)  ❌
```

### Fixed Flow (Correct)
```
My Inventory Display:
  ↓
  Gets DrugPurchase records (NEW!)
  ↓
  Shows: quantityPurchased = 10  ✅
```

---

## Updated Frontend Components

### 1. Inventory Hook (React)

**File:** `frontend/src/hooks/useInventory.js` (CREATE NEW)

```javascript
import { useEffect, useState } from 'react';
import axios from 'axios';

export const useInventory = (token) => {
  const [inventory, setInventory] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!token) return;

    const fetchInventory = async () => {
      setLoading(true);
      try {
        // Get purchase history (actual quantities you bought)
        const response = await axios.get(
          'http://localhost:5000/api/v1/drug/purchase/history',
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        // Transform to match UI expectations
        const purchases = response.data.data.map((purchase) => ({
          id: purchase.transactionId,
          name: purchase.drugName,
          batch: purchase.batchNumber,
          quantity: purchase.quantityPurchased,  // ✅ CORRECT: Purchased qty
          remaining: purchase.quantityRemaining,  // ✅ NEW: Remaining qty
          blockNumber: purchase.blockNumber,
          transactionHash: purchase.transactionHash,
          date: new Date(purchase.date).toLocaleDateString(),
          status: 'TRANSFERRED',
        }));

        setInventory(purchases);
        setError(null);
      } catch (err) {
        console.error('Error fetching inventory:', err);
        setError(err.response?.data?.message || 'Failed to fetch inventory');
        setInventory([]);
      } finally {
        setLoading(false);
      }
    };

    fetchInventory();
  }, [token]);

  return { inventory, expenses, loading, error };
};
```

### 2. Updated Inventory Display Component

**File:** `frontend/src/components/InventoryTable.jsx` (UPDATE EXISTING)

```javascript
import React, { useState } from 'react';
import { useInventory } from '../hooks/useInventory';

export const InventoryTable = ({ token }) => {
  const { inventory, loading, error } = useInventory(token);
  const [selectedPurchase, setSelectedPurchase] = useState(null);

  return (
    <div className="inventory-container">
      <h2>My Inventory</h2>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {loading ? (
        <div className="loading">Loading inventory...</div>
      ) : inventory && inventory.length > 0 ? (
        <table className="inventory-table">
          <thead>
            <tr>
              <th>Drug Name</th>
              <th>Batch</th>
              <th>Purchased Qty</th>  {/* ✅ CHANGED: Now shows correct qty */}
              <th>Remaining</th>      {/* ✅ NEW: Shows batch remaining */}
              <th>Transaction ID</th>
              <th>Block #</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {inventory.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.batch}</td>
                <td className="qty-highlight">
                  {item.quantity} units
                </td>  {/* ✅ Correct quantity */}
                <td>{item.remaining} units</td>
                <td className="code">{item.transactionId}</td>
                <td className="code">{item.blockNumber}</td>
                <td>{item.date}</td>
                <td>
                  <button
                    onClick={() => setSelectedPurchase(item)}
                    className="btn-verify"
                  >
                    Verify
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="no-data">No purchases yet</p>
      )}

      {/* Show purchase details when clicked */}
      {selectedPurchase && (
        <PurchaseDetails
          purchase={selectedPurchase}
          token={token}
          onClose={() => setSelectedPurchase(null)}
        />
      )}
    </div>
  );
};

// Component to show full transaction details for teacher
const PurchaseDetails = ({ purchase, token, onClose }) => {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const response = await axios.get(
          `http://localhost:5000/api/v1/drug/transaction/details?transactionHash=${purchase.transactionHash}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setDetails(response.data.data);
      } catch (error) {
        console.error('Error fetching details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [purchase, token]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <header className="modal-header">
          <h3>Purchase Verification Report</h3>
          <button onClick={onClose} className="close-btn">&times;</button>
        </header>

        {loading ? (
          <p>Loading verification details...</p>
        ) : details ? (
          <div className="details-content">
            {/* Transaction Info */}
            <section>
              <h4>📋 Transaction Information</h4>
              <div className="info-grid">
                <div className="info-item">
                  <label>Transaction ID</label>
                  <code>{details.transactionId}</code>
                </div>
                <div className="info-item">
                  <label>Block Number</label>
                  <code>{details.blockNumber}</code>
                </div>
                <div className="info-item">
                  <label>Transaction Hash</label>
                  <code className="truncate">
                    {details.transactionHash}
                  </code>
                </div>
              </div>
            </section>

            {/* Drug Info */}
            <section>
              <h4>💊 Drug Information</h4>
              <div className="info-grid">
                <div className="info-item">
                  <label>Drug Name</label>
                  <span>{details.drug.name}</span>
                </div>
                <div className="info-item">
                  <label>Batch</label>
                  <span>{details.drug.batchNumber}</span>
                </div>
                <div className="info-item">
                  <label>Manufacturing Date</label>
                  <span>{new Date(details.drug.manufacturingDate).toLocaleDateString()}</span>
                </div>
                <div className="info-item">
                  <label>Expiry Date</label>
                  <span>{new Date(details.drug.expiryDate).toLocaleDateString()}</span>
                </div>
              </div>
            </section>

            {/* Purchase Details - KEY INFO */}
            <section style={{ backgroundColor: '#d4edda', padding: '15px', borderRadius: '5px' }}>
              <h4>✅ Purchase Verification (FOR TEACHER)</h4>
              <div className="info-grid">
                <div className="info-item emphasis">
                  <label>You Purchased</label>
                  <span className="highlight">
                    {details.purchase.quantityPurchased} units
                  </span>
                </div>
                <div className="info-item emphasis">
                  <label>Remaining in Batch</label>
                  <span className="highlight">
                    {details.purchase.quantityRemaining} units
                  </span>
                </div>
                <div className="info-item">
                  <label>Purchase Date</label>
                  <span>{new Date(details.purchase.date).toLocaleString()}</span>
                </div>
              </div>
            </section>

            {/* Parties */}
            <section>
              <h4>👥 Transaction Parties</h4>
              <div className="parties-grid">
                <div className="party">
                  <h5>👤 Buyer (You)</h5>
                  <p><strong>Name:</strong> {details.buyer.name}</p>
                  <p><strong>Role:</strong> {details.buyer.role}</p>
                  <p><strong>Email:</strong> {details.buyer.email}</p>
                </div>
                <div className="party">
                  <h5>🏭 Seller</h5>
                  <p><strong>Name:</strong> {details.seller.name}</p>
                  <p><strong>Role:</strong> {details.seller.role}</p>
                  <p><strong>Email:</strong> {details.seller.email}</p>
                </div>
              </div>
            </section>

            {/* Blockchain Proof */}
            <section>
              <h4>🔐 Blockchain Verification</h4>
              <pre className="verification-text">
                {details.verificationInfo}
              </pre>
            </section>

            {/* Actions */}
            <footer className="modal-footer">
              <button
                onClick={() => window.print()}
                className="btn-primary"
              >
                Print for Teacher
              </button>
              <button
                onClick={() => {
                  const text = JSON.stringify(details, null, 2);
                  navigator.clipboard.writeText(text);
                  alert('Copied to clipboard!');
                }}
                className="btn-secondary"
              >
                Copy Report
              </button>
              <button
                onClick={onClose}
                className="btn-secondary"
              >
                Close
              </button>
            </footer>
          </div>
        ) : (
          <p>Failed to load details</p>
        )}
      </div>
    </div>
  );
};

export default InventoryTable;
```

### 3. CSS Styling

**File:** `frontend/src/components/InventoryTable.css` (CREATE/UPDATE)

```css
.inventory-container {
  padding: 20px;
}

.inventory-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 20px;
}

.inventory-table th {
  background-color: #007bff;
  color: white;
  padding: 12px;
  text-align: left;
  font-weight: 600;
}

.inventory-table td {
  border-bottom: 1px solid #ddd;
  padding: 12px;
}

.inventory-table tr:hover {
  background-color: #f5f5f5;
}

/* Highlight correct quantity */
.qty-highlight {
  background-color: #e7f3ff;
  font-weight: bold;
  color: #0066cc;
  padding: 12px;
  border-radius: 4px;
}

.code {
  font-family: 'Courier New', monospace;
  font-size: 12px;
  background-color: #f5f5f5;
  padding: 4px 8px;
  border-radius: 3px;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 8px;
  max-width: 900px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 0;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.modal-header {
  background-color: #007bff;
  color: white;
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #ddd;
}

.modal-header h3 {
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  font-size: 28px;
  cursor: pointer;
  color: white;
}

.details-content {
  padding: 20px;
}

.details-content section {
  margin-bottom: 20px;
}

.details-content h4 {
  margin-top: 0;
  border-bottom: 2px solid #007bff;
  padding-bottom: 10px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 15px;
}

.info-item {
  display: flex;
  flex-direction: column;
}

.info-item label {
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
  font-size: 12px;
  text-transform: uppercase;
}

.info-item span,
.info-item code {
  background-color: #f5f5f5;
  padding: 8px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
  word-break: break-all;
}

.info-item.emphasis span {
  background-color: #fff3cd;
  font-weight: bold;
  font-size: 16px;
}

.info-item.emphasis .highlight {
  background-color: #28a745;
  color: white;
  padding: 12px;
  border-radius: 4px;
  font-size: 18px;
}

.verification-text {
  background-color: #f5f5f5;
  padding: 15px;
  border-radius: 4px;
  overflow-x: auto;
}

.parties-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 15px;
}

.party {
  border: 2px solid #007bff;
  border-radius: 8px;
  padding: 15px;
  background-color: #f9f9f9;
}

.party h5 {
  margin-top: 0;
  color: #007bff;
}

.party p {
  margin: 8px 0;
}

.modal-footer {
  padding: 20px;
  border-top: 1px solid #ddd;
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.btn-primary,
.btn-secondary {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 600;
}

.btn-primary {
  background-color: #007bff;
  color: white;
}

.btn-primary:hover {
  background-color: #0056b3;
}

.btn-secondary {
  background-color: #6c757d;
  color: white;
}

.btn-secondary:hover {
  background-color: #545b62;
}

.btn-verify {
  background-color: #28a745;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 600;
}

.btn-verify:hover {
  background-color: #218838;
}

@media print {
  .modal-footer {
    display: none;
  }
  
  .modal-overlay {
    background: white;
  }
  
  .modal-content {
    box-shadow: none;
  }
}
```

---

## Integration Steps

1. **Create new hook:** Add `useInventory.js` to `frontend/src/hooks/`
2. **Update component:** Replace inventory display with new component
3. **Add CSS:** Include styling file
4. **Test:** 
   - Login as Distributor
   - Make a purchase with `quantityPurchased: 10`
   - Check "My Inventory" - should show 10 units ✅
   - Click "Verify" button to see full blockchain proof

---

## Result

**Before:**
```
My Inventory
dolo 650 (Batch 650)
Quantity: 50 units  ❌
```

**After:**
```
My Inventory
dolo 650 (Batch 650)
Purchased Qty: 10 units  ✅
Remaining: 40 units  ✅
```

---

## For Teacher Verification

The "Verify" button now shows:
- ✅ Exact quantity purchased (10)
- ✅ Block number where recorded
- ✅ Transaction hash proof
- ✅ All parties involved
- ✅ Print-friendly format

Your teacher can verify everything! 🎓
