import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { drugAPI, iotAPI } from '../services/api';
import { Card, Button, Badge, Alert, Loading } from '../components/UI';
import { Input, TextArea, FileInput, Select } from '../components/Form';
import { WalletConnect } from '../components/WalletConnect';
import { QRCodeDisplay } from '../components/QRScanner';
import { BlockExplorer } from '../components/BlockExplorer';
import { Plus, Package, TrendingUp, ShoppingCart, History, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import supplyChainService from '../services/supplyChainService';

export function ManufacturerDashboard() {
  const { user, walletAddress } = useAuth();
  const [drugs, setDrugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDrug, setShowCreateDrug] = useState(false);
  const [newDrugQR, setNewDrugQR] = useState(null);
  const [formData, setFormData] = useState({
    drugName: '',
    batchNumber: '',
    manufacturingDate: '',
    expiryDate: '',
    quantity: '',
    documents: null,
  });

  useEffect(() => {
    fetchDrugs();
  }, []);

  const fetchDrugs = async () => {
    try {
      setLoading(true);
      const response = await drugAPI.getManufacturerDrugs();
      setDrugs(Array.isArray(response.data.data) ? response.data.data : []);
    } catch (error) {
      toast.error('Failed to fetch drugs');
      console.error(error);
      setDrugs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDrug = async (e) => {
    e.preventDefault();

    // Validate all fields are filled
    if (!formData.drugName || !formData.batchNumber || !formData.manufacturingDate || !formData.expiryDate || !formData.quantity) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      const payload = {
        name: formData.drugName,
        batchNumber: formData.batchNumber,
        manufacturingDate: formData.manufacturingDate, // Send as ISO string directly
        expiryDate: formData.expiryDate, // Send as ISO string directly
        quantity: parseInt(formData.quantity),
      };
      
      console.log('Sending payload:', payload);
      const response = await drugAPI.createBatch(payload);

      toast.success('Drug batch created successfully!');
      setNewDrugQR(response.data.qrCode);
      setFormData({
        drugName: '',
        batchNumber: '',
        manufacturingDate: '',
        expiryDate: '',
        quantity: '',
        documents: null,
      });
      // Refresh list
      setTimeout(fetchDrugs, 1000);
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.response?.data?.error || 'Failed to create batch';
      toast.error(errorMsg);
      console.error('Error details:', error.response?.data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-primary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">Manufacturer Dashboard</h1>
          <div className="flex gap-4 items-center">
            <Badge variant="info">{user?.organizationName}</Badge>
            <WalletConnect />
          </div>
        </div>

        {/* Create Drug Section */}
        <Card className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">Drug Batches</h2>
            <Button
              variant="primary"
              onClick={() => setShowCreateDrug(!showCreateDrug)}
              className="flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Create Batch
            </Button>
          </div>

          {showCreateDrug && (
            <form onSubmit={handleCreateDrug} className="bg-slate-700/50 p-6 rounded-lg mb-6 space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="Drug Name"
                  value={formData.drugName}
                  onChange={(e) => setFormData({ ...formData, drugName: e.target.value })}
                  placeholder="e.g., Aspirin"
                  required
                />
                <Input
                  label="Batch Number"
                  value={formData.batchNumber}
                  onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                  placeholder="e.g., BATCH-001"
                  required
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  label="Manufacturing Date"
                  type="date"
                  value={formData.manufacturingDate}
                  onChange={(e) => setFormData({ ...formData, manufacturingDate: e.target.value })}
                  required
                />
                <Input
                  label="Expiry Date"
                  type="date"
                  value={formData.expiryDate}
                  onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                  required
                />
              </div>

              <Input
                label="Quantity"
                type="number"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                placeholder="Number of units"
                required
              />

              <FileInput
                label="Upload Documents (Optional)"
                accept=".pdf,.doc,.docx,.jpg,.png"
                onChange={(e) => setFormData({ ...formData, documents: e.target.files[0] })}
              />

              <div className="flex gap-4">
                <Button type="submit" variant="success" loading={loading}>
                  Create Batch
                </Button>
                <Button type="button" variant="secondary" onClick={() => setShowCreateDrug(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          )}

          {newDrugQR && (
            <Alert
              title="Batch Created"
              message="Your QR code has been generated. Download it for tracking."
              variant="success"
            />
          )}
        </Card>

        {/* QR Code Display */}
        {newDrugQR && (
          <Card className="mb-8">
            <h3 className="text-xl font-bold text-white mb-6">Generated QR Code</h3>
            <div className="flex justify-center">
              <QRCodeDisplay value={newDrugQR} name={formData.batchNumber} />
            </div>
          </Card>
        )}

        {/* Drugs List */}
        <Card>
          <h3 className="text-xl font-bold text-white mb-6">Your Drug Batches</h3>
          {loading ? (
            <Loading size="lg" />
          ) : drugs.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No drug batches created yet</p>
          ) : (
            <div className="space-y-4">
              {drugs.map((drug) => (
                <div
                  key={drug._id}
                  className="border border-slate-600 rounded-lg p-4 hover:bg-slate-700/50 transition"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <Package className="w-6 h-6 text-accent" />
                      <div>
                        <h4 className="text-lg font-semibold text-white">{drug.name}</h4>
                        <p className="text-sm text-gray-400">Batch: {drug.batchNumber}</p>
                      </div>
                    </div>
                    <Badge variant="success">Active</Badge>
                  </div>
                  <div className="grid md:grid-cols-3 gap-4 text-sm text-gray-400">
                    <div>
                      <p className="text-gray-500">Quantity</p>
                      <p className="text-white font-medium">{drug.quantity} units</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Expiry Date</p>
                      <p className="text-white font-medium">
                        {new Date(drug.expiryDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">Status</p>
                      <p className="text-white font-medium">{drug.status || 'Created'}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

/**
 * DistributorDashboard - Purchase from manufacturers, sell to pharmacies
 */
export function DistributorDashboard() {
  const { user, walletAddress } = useAuth();
  const [availableDrugs, setAvailableDrugs] = useState([]);
  const [myInventory, setMyInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPurchaseForm, setShowPurchaseForm] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedDrug, setSelectedDrug] = useState(null);
  const [purchaseData, setPurchaseData] = useState({ quantity: '' });

  useEffect(() => {
    fetchAvailableDrugs();
    fetchMyInventory();
  }, []);

  const fetchAvailableDrugs = async () => {
    try {
      setLoading(true);
      // Fetch all available drugs from manufacturers
      const response = await drugAPI.getAvailableDrugs();
      setAvailableDrugs(Array.isArray(response.data.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching available drugs:', error);
      setAvailableDrugs([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyInventory = async () => {
    try {
      // Fetch user's current inventory (drugs owned by distributor)
      const response = await drugAPI.getUserInventory();
      setMyInventory(Array.isArray(response.data.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching inventory:', error);
      setMyInventory([]);
    }
  };

  const handlePurchase = async (drug) => {
    const validation = supplyChainService.validateTransaction({
      buyerRole: 'DISTRIBUTOR',
      sellerRole: 'MANUFACTURER',
      drugBatchId: drug.drugId,
      quantity: parseInt(purchaseData.quantity),
      expiryDate: drug.expiryDate,
    });

    if (!validation.valid) {
      toast.error(validation.errors[0]);
      return;
    }

    try {
      setLoading(true);
      // Use wallet address if available, otherwise use user ID as fallback
      const transferAddress = walletAddress || `user_${user?.userId}`;
      
      await drugAPI.transferDrug({
        drugId: drug.drugId,
        toAddress: transferAddress,
        location: 'Distributor Warehouse',
        notes: `Purchased by distributor: ${user?.organizationName}`,
      });
      toast.success('Drug purchased successfully!');
      setShowPurchaseForm(false);
      setPurchaseData({ quantity: '' });
      setSelectedDrug(null);
      fetchAvailableDrugs();
      fetchMyInventory();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Purchase failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-primary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">Distributor Dashboard</h1>
          <div className="flex gap-4 items-center">
            <Badge variant="info">{user?.organizationName}</Badge>
            <WalletConnect />
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <Card>
            <div className="flex items-center gap-3">
              <Package className="w-8 h-8 text-accent" />
              <div>
                <p className="text-gray-400 text-sm">Inventory Items</p>
                <p className="text-2xl font-bold text-white">{myInventory.length}</p>
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-center gap-3">
              <ShoppingCart className="w-8 h-8 text-accent" />
              <div>
                <p className="text-gray-400 text-sm">Available to Buy</p>
                <p className="text-2xl font-bold text-white">{availableDrugs.length}</p>
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-center gap-3">
              <AlertCircle className="w-8 h-8 text-accent" />
              <div>
                <p className="text-gray-400 text-sm">Expiring Soon</p>
                <p className="text-2xl font-bold text-white">0</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Available Drugs from Manufacturers */}
        <Card className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-6">Available Drugs (from Manufacturers)</h2>
          {loading ? (
            <Loading size="lg" />
          ) : availableDrugs.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No drugs available for purchase</p>
          ) : (
            <div className="space-y-4">
              {availableDrugs.map((drug) => (
                <div key={drug._id} className="border border-slate-600 rounded-lg p-4 hover:bg-slate-700/50 transition">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-white">{drug.name}</h3>
                      <p className="text-sm text-gray-400">Batch: {drug.batchNumber}</p>
                    </div>
                    <Badge variant="success">Available</Badge>
                  </div>
                  <div className="grid md:grid-cols-4 gap-4 mb-4 text-sm text-gray-400">
                    <div>
                      <p className="text-gray-500">Quantity</p>
                      <p className="text-white font-medium">{drug.quantity} units</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Expiry</p>
                      <p className="text-white font-medium">{new Date(drug.expiryDate).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Price (per unit)</p>
                      <p className="text-white font-medium">₹100</p>
                    </div>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setSelectedDrug(drug);
                        setShowPurchaseForm(true);
                      }}
                    >
                      Purchase
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* My Inventory */}
        <Card>
          <h2 className="text-2xl font-bold text-white mb-6">My Inventory</h2>
          {myInventory.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No drugs in inventory</p>
          ) : (
            <div className="space-y-4">
              {myInventory.map((drug) => (
                <div key={drug._id} className="border border-slate-600 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-white">{drug.name}</h3>
                  <div className="grid md:grid-cols-4 gap-4 mt-3 text-sm text-gray-400">
                    <div>
                      <p className="text-gray-500">Batch</p>
                      <p className="text-white">{drug.batchNumber}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Quantity</p>
                      <p className="text-white">{drug.quantity} units</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Status</p>
                      <p className="text-white">{drug.status || 'In Stock'}</p>
                    </div>
                    <Button 
                      variant="secondary" 
                      size="sm"
                      onClick={() => {
                        setSelectedDrug(drug);
                        setShowDetails(true);
                      }}
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Purchase Form Modal */}
        {showPurchaseForm && selectedDrug && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">Purchase Drug</h2>
                <button 
                  onClick={() => {
                    setShowPurchaseForm(false);
                    setSelectedDrug(null);
                  }}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 mb-6">
                <div>
                  <p className="text-gray-400 text-sm">Drug Name</p>
                  <p className="text-white font-medium">{selectedDrug.name}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Batch Number</p>
                  <p className="text-white font-medium">{selectedDrug.batchNumber}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Available Quantity</p>
                  <p className="text-white font-medium">{selectedDrug.quantity} units</p>
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Quantity to Purchase</label>
                  <Input
                    type="number"
                    min="1"
                    max={selectedDrug.quantity}
                    value={purchaseData.quantity}
                    onChange={(e) => setPurchaseData({ quantity: e.target.value })}
                    placeholder="Enter quantity"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={() => {
                    setShowPurchaseForm(false);
                    setSelectedDrug(null);
                    setPurchaseData({ quantity: '' });
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  className="flex-1"
                  onClick={() => handlePurchase(selectedDrug)}
                  disabled={loading || !purchaseData.quantity}
                >
                  {loading ? 'Processing...' : 'Complete Purchase'}
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* View Details Modal */}
        {showDetails && selectedDrug && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">Drug Details</h2>
                <button 
                  onClick={() => {
                    setShowDetails(false);
                    setSelectedDrug(null);
                  }}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-gray-400 text-sm">Drug Name</p>
                  <p className="text-white font-medium">{selectedDrug.name}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Batch Number</p>
                  <p className="text-white">{selectedDrug.batchNumber}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Quantity</p>
                  <p className="text-white">{selectedDrug.quantity} units</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Status</p>
                  <p className="text-white">{selectedDrug.status || 'In Stock'}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Expiry Date</p>
                  <p className="text-white">{new Date(selectedDrug.expiryDate).toLocaleDateString()}</p>
                </div>
              </div>

              <Button
                variant="secondary"
                className="w-full mt-6"
                onClick={() => {
                  setShowDetails(false);
                  setSelectedDrug(null);
                }}
              >
                Close
              </Button>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * SupplierDashboard - Purchase from distributors, sell to pharmacists
 */
export function SupplierDashboard() {
  const { user, walletAddress } = useAuth();
  const [availableDrugs, setAvailableDrugs] = useState([]);
  const [myInventory, setMyInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPurchaseForm, setShowPurchaseForm] = useState(false);
  const [selectedDrug, setSelectedDrug] = useState(null);
  const [purchaseData, setPurchaseData] = useState({ quantity: '' });

  useEffect(() => {
    fetchAvailableDrugs();
    fetchMyInventory();
  }, []);

  const fetchAvailableDrugs = async () => {
    try {
      setLoading(true);
      // Fetch all available drugs from distributors
      const response = await drugAPI.getAvailableDrugs();
      setAvailableDrugs(Array.isArray(response.data.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching available drugs:', error);
      setAvailableDrugs([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyInventory = async () => {
    try {
      // Fetch supplier's current inventory (drugs they own)
      const response = await drugAPI.getUserInventory();
      setMyInventory(Array.isArray(response.data.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching inventory:', error);
      setMyInventory([]);
    }
  };

  const handlePurchase = async (drug) => {
    const validation = supplyChainService.validateTransaction({
      buyerRole: 'SUPPLIER',
      sellerRole: 'DISTRIBUTOR',
      drugBatchId: drug.drugId,
      quantity: parseInt(purchaseData.quantity),
      expiryDate: drug.expiryDate,
    });

    if (!validation.valid) {
      toast.error(validation.errors[0]);
      return;
    }

    try {
      setLoading(true);
      // Use wallet address if available, otherwise use user ID as fallback
      const transferAddress = walletAddress || `user_${user?.userId}`;
      
      await drugAPI.transferDrug({
        drugId: drug.drugId,
        toAddress: transferAddress,
        location: 'Supplier Warehouse',
        notes: `Purchased by supplier: ${user?.organizationName}`,
      });
      toast.success('Drug purchased successfully!');
      setShowPurchaseForm(false);
      setPurchaseData({ quantity: '' });
      setSelectedDrug(null);
      fetchAvailableDrugs();
      fetchMyInventory();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Purchase failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-primary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">Supplier Dashboard</h1>
          <div className="flex gap-4 items-center">
            <Badge variant="info">{user?.organizationName}</Badge>
            <WalletConnect />
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <Card>
            <div className="flex items-center gap-3">
              <Package className="w-8 h-8 text-accent" />
              <div>
                <p className="text-gray-400 text-sm">Inventory Items</p>
                <p className="text-2xl font-bold text-white">{myInventory.length}</p>
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-center gap-3">
              <ShoppingCart className="w-8 h-8 text-accent" />
              <div>
                <p className="text-gray-400 text-sm">Available to Buy</p>
                <p className="text-2xl font-bold text-white">{availableDrugs.length}</p>
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-accent" />
              <div>
                <p className="text-gray-400 text-sm">Role</p>
                <p className="text-lg font-bold text-white">Supplier</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Available Drugs from Distributors */}
        <Card className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-6">Available Drugs (from Distributors)</h2>
          {loading ? (
            <Loading size="lg" />
          ) : availableDrugs.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No drugs available for purchase from distributors</p>
          ) : (
            <div className="space-y-4">
              {availableDrugs.map((drug) => (
                <div
                  key={drug.drugId}
                  className="border border-slate-600 rounded-lg p-4 flex justify-between items-center"
                >
                  <div>
                    <h3 className="text-white font-semibold">{drug.name}</h3>
                    <p className="text-gray-400 text-sm">Batch: {drug.batchNumber}</p>
                    <p className="text-gray-400 text-sm">Quantity: {drug.quantity}</p>
                    <p className="text-gray-400 text-sm">
                      Expires: {new Date(drug.expiryDate).toLocaleDateString()}
                    </p>
                    {drug.currentOwnerId && (
                      <p className="text-gray-400 text-sm">
                        Seller: {drug.currentOwnerId?.organizationName || 'Unknown'}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="primary"
                    onClick={() => {
                      setSelectedDrug(drug);
                      setShowPurchaseForm(true);
                    }}
                  >
                    Purchase
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* My Inventory */}
        <Card>
          <h2 className="text-2xl font-bold text-white mb-6">My Inventory</h2>
          {myInventory.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No drugs in inventory yet</p>
          ) : (
            <div className="space-y-4">
              {myInventory.map((drug) => (
                <div
                  key={drug.drugId}
                  className="border border-slate-600 rounded-lg p-4"
                >
                  <h3 className="text-white font-semibold">{drug.name}</h3>
                  <p className="text-gray-400 text-sm">Batch: {drug.batchNumber}</p>
                  <p className="text-gray-400 text-sm">Quantity: {drug.quantity}</p>
                  <p className="text-gray-400 text-sm">Status: {drug.status}</p>
                  <p className="text-gray-400 text-sm">
                    Expires: {new Date(drug.expiryDate).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Purchase Modal */}
        {showPurchaseForm && selectedDrug && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="w-full max-w-md">
              <h3 className="text-xl font-bold text-white mb-4">
                Purchase: {selectedDrug.name}
              </h3>
              <div className="space-y-4">
                <div>
                  <p className="text-gray-400 text-sm">Available: {selectedDrug.quantity} units</p>
                  <p className="text-gray-400 text-sm">Batch: {selectedDrug.batchNumber}</p>
                </div>
                <Input
                  type="number"
                  placeholder="Quantity to purchase"
                  value={purchaseData.quantity}
                  onChange={(e) => setPurchaseData({ quantity: e.target.value })}
                  max={selectedDrug.quantity}
                  min={1}
                />
              </div>
              <div className="flex gap-4 mt-6">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setShowPurchaseForm(false);
                    setSelectedDrug(null);
                    setPurchaseData({ quantity: '' });
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  className="flex-1"
                  onClick={() => handlePurchase(selectedDrug)}
                  disabled={loading || !purchaseData.quantity}
                >
                  {loading ? 'Processing...' : 'Complete Purchase'}
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * PharmacistDashboard - Purchase from distributors, sell to patients
 */
export function PharmacistDashboard() {
  const { user, walletAddress } = useAuth();
  const [availableDrugs, setAvailableDrugs] = useState([]);
  const [myInventory, setMyInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPurchaseForm, setShowPurchaseForm] = useState(false);
  const [selectedDrug, setSelectedDrug] = useState(null);
  const [purchaseData, setPurchaseData] = useState({ quantity: '' });

  useEffect(() => {
    fetchAvailableDrugs();
    fetchMyInventory();
  }, []);

  const fetchAvailableDrugs = async () => {
    try {
      setLoading(true);
      // Fetch available drugs from distributors
      const response = await drugAPI.getAvailableDrugs();
      setAvailableDrugs(Array.isArray(response.data.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching available drugs:', error);
      setAvailableDrugs([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyInventory = async () => {
    try {
      // Fetch pharmacist's current inventory (drugs they own)
      const response = await drugAPI.getUserInventory();
      setMyInventory(Array.isArray(response.data.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching inventory:', error);
      setMyInventory([]);
    }
  };

  const handlePurchase = async (drug) => {
    const validation = supplyChainService.validateTransaction({
      buyerRole: 'PHARMACY',
      sellerRole: 'SUPPLIER',
      drugBatchId: drug.drugId,
      quantity: parseInt(purchaseData.quantity),
      expiryDate: drug.expiryDate,
    });

    if (!validation.valid) {
      toast.error(validation.errors[0]);
      return;
    }

    try {
      setLoading(true);
      // Use wallet address if available, otherwise use user ID as fallback
      const transferAddress = walletAddress || `user_${user?.userId}`;
      
      await drugAPI.transferDrug({
        drugId: drug.drugId,
        toAddress: transferAddress,
        location: 'Pharmacy Store',
        notes: `Purchased by pharmacy: ${user?.organizationName}`,
      });
      toast.success('Drug purchased successfully!');
      setShowPurchaseForm(false);
      setPurchaseData({ quantity: '' });
      setSelectedDrug(null);
      fetchAvailableDrugs();
      fetchMyInventory();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Purchase failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-primary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">Pharmacist Dashboard</h1>
          <div className="flex gap-4 items-center">
            <Badge variant="info">{user?.organizationName}</Badge>
            <WalletConnect />
          </div>
        </div>

        {/* Available Drugs from Distributors & Suppliers */}
        <Card className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-6">Available Drugs (from Distributors & Suppliers)</h2>
          {loading ? (
            <Loading size="lg" />
          ) : availableDrugs.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No drugs available for purchase</p>
          ) : (
            <div className="space-y-4">
              {availableDrugs.map((drug) => (
                <div key={drug._id} className="border border-slate-600 rounded-lg p-4 hover:bg-slate-700/50 transition">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-white">{drug.name}</h3>
                      <p className="text-sm text-gray-400">Batch: {drug.batchNumber}</p>
                    </div>
                    <Badge variant="success">Available</Badge>
                  </div>
                  <div className="grid md:grid-cols-4 gap-4 mb-4 text-sm text-gray-400">
                    <div>
                      <p className="text-gray-500">Quantity</p>
                      <p className="text-white font-medium">{drug.quantity} units</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Expiry</p>
                      <p className="text-white font-medium">{new Date(drug.expiryDate).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Price (per unit)</p>
                      <p className="text-white font-medium">₹150</p>
                    </div>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setSelectedDrug(drug);
                        setShowPurchaseForm(true);
                      }}
                    >
                      Purchase
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* My Inventory */}
        <Card>
          <h2 className="text-2xl font-bold text-white mb-6">My Inventory (Available for Retail)</h2>
          {myInventory.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No drugs in inventory</p>
          ) : (
            <div className="space-y-4">
              {myInventory.map((drug) => (
                <div key={drug._id} className="border border-slate-600 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-white">{drug.name}</h3>
                  <div className="grid md:grid-cols-5 gap-4 mt-3 text-sm text-gray-400">
                    <div>
                      <p className="text-gray-500">Batch</p>
                      <p className="text-white">{drug.batchNumber}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Quantity</p>
                      <p className="text-white">{drug.quantity} units</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Status</p>
                      <p className="text-white">{drug.status || 'In Stock'}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Expiry</p>
                      <p className="text-white">{new Date(drug.expiryDate).toLocaleDateString()}</p>
                    </div>
                    <Button variant="secondary" size="sm">View</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Purchase Form Modal */}
        {showPurchaseForm && selectedDrug && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">Purchase Drug</h2>
                <button 
                  onClick={() => {
                    setShowPurchaseForm(false);
                    setSelectedDrug(null);
                  }}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 mb-6">
                <div>
                  <p className="text-gray-400 text-sm">Drug Name</p>
                  <p className="text-white font-medium">{selectedDrug.name}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Batch Number</p>
                  <p className="text-white font-medium">{selectedDrug.batchNumber}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Available Quantity</p>
                  <p className="text-white font-medium">{selectedDrug.quantity} units</p>
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Quantity to Purchase</label>
                  <Input
                    type="number"
                    min="1"
                    max={selectedDrug.quantity}
                    value={purchaseData.quantity}
                    onChange={(e) => setPurchaseData({ quantity: e.target.value })}
                    placeholder="Enter quantity"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={() => {
                    setShowPurchaseForm(false);
                    setSelectedDrug(null);
                    setPurchaseData({ quantity: '' });
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  className="flex-1"
                  onClick={() => handlePurchase(selectedDrug)}
                  disabled={loading || !purchaseData.quantity}
                >
                  {loading ? 'Processing...' : 'Complete Purchase'}
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * BuyerDashboard - Purchase from pharmacies
 */
export function BuyerDashboard() {
  const { user, walletAddress } = useAuth();
  const [availableDrugs, setAvailableDrugs] = useState([]);
  const [myInventory, setMyInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPurchaseForm, setShowPurchaseForm] = useState(false);
  const [selectedDrug, setSelectedDrug] = useState(null);
  const [purchaseData, setPurchaseData] = useState({ quantity: '' });

  useEffect(() => {
    fetchAvailableDrugs();
    fetchMyInventory();
  }, []);

  const fetchAvailableDrugs = async () => {
    try {
      setLoading(true);
      const response = await drugAPI.getAvailableDrugs();
      setAvailableDrugs(Array.isArray(response.data.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching available drugs:', error);
      setAvailableDrugs([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyInventory = async () => {
    try {
      const response = await drugAPI.getUserInventory();
      setMyInventory(Array.isArray(response.data.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching inventory:', error);
      setMyInventory([]);
    }
  };

  const handlePurchase = async (drug) => {
    if (!purchaseData.quantity) {
      toast.error('Please enter quantity');
      return;
    }

    try {
      setLoading(true);
      const transferAddress = walletAddress || `user_${user?.userId}`;
      
      await drugAPI.transferDrug({
        drugId: drug.drugId,
        toAddress: transferAddress,
        location: 'Home',
        notes: `Purchased by patient: ${user?.fullName}`,
      });
      toast.success('Drug purchased successfully!');
      setShowPurchaseForm(false);
      setPurchaseData({ quantity: '' });
      setSelectedDrug(null);
      await fetchAvailableDrugs();
      await fetchMyInventory();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Purchase failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-primary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">Patient Dashboard</h1>
          <div className="flex gap-4 items-center">
            <Badge variant="info">Patient</Badge>
            <WalletConnect />
          </div>
        </div>

        <Card>
          <h2 className="text-2xl font-bold text-white mb-6">Available Drugs (from Pharmacies)</h2>
          {loading ? (
            <Loading size="lg" />
          ) : availableDrugs.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No drugs available from pharmacies</p>
          ) : (
            <div className="space-y-4">
              {availableDrugs.map((drug) => (
                <div key={drug._id} className="border border-slate-600 rounded-lg p-4 hover:bg-slate-700/50 transition">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-white">{drug.name}</h3>
                      <p className="text-sm text-gray-400">Batch: {drug.batchNumber}</p>
                    </div>
                    <Badge variant="success">Available</Badge>
                  </div>
                  <div className="grid md:grid-cols-4 gap-4 mb-4 text-sm text-gray-400">
                    <div>
                      <p className="text-gray-500">Quantity</p>
                      <p className="text-white font-medium">{drug.quantity} units</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Expiry</p>
                      <p className="text-white font-medium">{new Date(drug.expiryDate).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Price (per unit)</p>
                      <p className="text-white font-medium">₹200</p>
                    </div>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setSelectedDrug(drug);
                        setShowPurchaseForm(true);
                      }}
                    >
                      Purchase
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* My Inventory - Purchased Drugs */}
        <Card className="mt-8">
          <h2 className="text-2xl font-bold text-white mb-6">My Inventory (Purchased Drugs)</h2>
          {myInventory.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No drugs in inventory yet. Purchase drugs from available pharmacies.</p>
          ) : (
            <div className="space-y-4">
              {myInventory.map((drug) => (
                <div
                  key={drug._id}
                  className="border border-slate-600 rounded-lg p-4 bg-slate-700/30 hover:bg-slate-700/50 transition"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-white">{drug.name}</h3>
                      <p className="text-sm text-gray-400">Batch: {drug.batchNumber}</p>
                    </div>
                    <Badge variant="info">In Inventory</Badge>
                  </div>
                  <div className="grid md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Quantity</p>
                      <p className="text-white font-medium">{drug.quantity} units</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Status</p>
                      <p className="text-white font-medium">{drug.status || 'In Stock'}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Expiry Date</p>
                      <p className="text-white font-medium">{new Date(drug.expiryDate).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Purchased Date</p>
                      <p className="text-white font-medium">{new Date(drug.updatedAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Purchase Form Modal */}
        {showPurchaseForm && selectedDrug && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">Purchase Drug</h2>
                <button 
                  onClick={() => {
                    setShowPurchaseForm(false);
                    setSelectedDrug(null);
                  }}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 mb-6">
                <div>
                  <p className="text-gray-400 text-sm">Drug Name</p>
                  <p className="text-white font-medium">{selectedDrug.name}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Batch Number</p>
                  <p className="text-white font-medium">{selectedDrug.batchNumber}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Available Quantity</p>
                  <p className="text-white font-medium">{selectedDrug.quantity} units</p>
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Quantity to Purchase</label>
                  <Input
                    type="number"
                    min="1"
                    max={selectedDrug.quantity}
                    value={purchaseData.quantity}
                    onChange={(e) => setPurchaseData({ quantity: e.target.value })}
                    placeholder="Enter quantity"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={() => {
                    setShowPurchaseForm(false);
                    setSelectedDrug(null);
                    setPurchaseData({ quantity: '' });
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  className="flex-1"
                  onClick={() => handlePurchase(selectedDrug)}
                  disabled={loading || !purchaseData.quantity}
                >
                  {loading ? 'Processing...' : 'Complete Purchase'}
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * RegulatorDashboard - Audit and monitoring
 */
export function RegulatorDashboard() {
  const { user } = useAuth();
  const [drugs, setDrugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDrug, setSelectedDrug] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeView, setActiveView] = useState('drugs'); // 'drugs' or 'blocks'

  useEffect(() => {
    fetchAllDrugs();
  }, []);

  const fetchAllDrugs = async () => {
    try {
      setLoading(true);
      const response = await drugAPI.getAllDrugs();
      setDrugs(Array.isArray(response.data.data) ? response.data.data : []);
    } catch (error) {
      toast.error('Failed to fetch drugs');
      console.error(error);
      setDrugs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (drug) => {
    try {
      const response = await drugAPI.getDrugBlockchainDetails(drug.drugId);
      setSelectedDrug(response.data.data);
      setShowDetails(true);
    } catch (error) {
      toast.error('Failed to load blockchain details');
      console.error(error);
    }
  };

  const filteredDrugs = drugs.filter(drug =>
    drug.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    drug.batchNumber?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-primary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">Regulator & Admin Dashboard</h1>
          <div className="flex gap-4 items-center">
            <Badge variant="info">System Administrator</Badge>
          </div>
        </div>

        {/* View Toggle Tabs */}
        <div className="flex gap-2 mb-8">
          <Button
            variant={activeView === 'drugs' ? 'primary' : 'secondary'}
            onClick={() => setActiveView('drugs')}
          >
            📊 Drug Ledger
          </Button>
          <Button
            variant={activeView === 'blocks' ? 'primary' : 'secondary'}
            onClick={() => setActiveView('blocks')}
          >
            ⛓️ Block Explorer
          </Button>
        </div>

        {/* Block Explorer View */}
        {activeView === 'blocks' && <BlockExplorer />}

        {/* Drug Ledger View */}
        {activeView === 'drugs' && (
          <>
            {/* Stats */}
            <div className="grid md:grid-cols-4 gap-4 mb-8">
              <Card>
                <div className="flex items-center gap-3">
                  <Package className="w-8 h-8 text-accent" />
                  <div>
                    <p className="text-gray-400 text-sm">Total Drugs</p>
                    <p className="text-2xl font-bold text-white">{drugs.length}</p>
                  </div>
                </div>
              </Card>
              <Card>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-8 h-8 text-success" />
                  <div>
                    <p className="text-gray-400 text-sm">Active</p>
                    <p className="text-2xl font-bold text-white">{drugs.filter(d => !d.isRecalled && !d.isExpired).length}</p>
                  </div>
                </div>
              </Card>
              <Card>
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-8 h-8 text-warning" />
                  <div>
                    <p className="text-gray-400 text-sm">Expired</p>
                    <p className="text-2xl font-bold text-white">{drugs.filter(d => d.isExpired).length}</p>
                  </div>
                </div>
              </Card>
              <Card>
                <div className="flex items-center gap-3">
                  <XCircle className="w-8 h-8 text-error" />
                  <div>
                    <p className="text-gray-400 text-sm">Recalled</p>
                    <p className="text-2xl font-bold text-white">{drugs.filter(d => d.isRecalled).length}</p>
                  </div>
                </div>
              </Card>
            </div>

            {/* All Drugs with Blockchain Data */}
            <Card>
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white mb-4">All Drugs - Blockchain Ledger</h2>
            <Input
              placeholder="Search by drug name or batch number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="mb-4"
            />
          </div>

          {loading ? (
            <Loading size="lg" />
          ) : filteredDrugs.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No drugs in system</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-slate-600">
                  <tr>
                    <th className="text-left py-3 px-4 text-gray-300 font-semibold">Drug Name</th>
                    <th className="text-left py-3 px-4 text-gray-300 font-semibold">Batch #</th>
                    <th className="text-left py-3 px-4 text-gray-300 font-semibold">Qty</th>
                    <th className="text-left py-3 px-4 text-gray-300 font-semibold">Transfers</th>
                    <th className="text-left py-3 px-4 text-gray-300 font-semibold">Status</th>
                    <th className="text-left py-3 px-4 text-gray-300 font-semibold">TX Hash</th>
                    <th className="text-left py-3 px-4 text-gray-300 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDrugs.map((drug) => (
                    <tr key={drug._id} className="border-b border-slate-700 hover:bg-slate-700/50 transition">
                      <td className="py-3 px-4"><p className="text-white font-medium">{drug.name}</p></td>
                      <td className="py-3 px-4"><p className="text-gray-400">{drug.batchNumber}</p></td>
                      <td className="py-3 px-4"><p className="text-white">{drug.quantity}</p></td>
                      <td className="py-3 px-4"><Badge variant="info">{drug.transferCount} transfers</Badge></td>
                      <td className="py-3 px-4">
                        {drug.isRecalled && <Badge variant="error">RECALLED</Badge>}
                        {drug.isExpired && !drug.isRecalled && <Badge variant="warning">EXPIRED</Badge>}
                        {!drug.isRecalled && !drug.isExpired && <Badge variant="success">ACTIVE</Badge>}
                      </td>
                      <td className="py-3 px-4">
                        {drug.transactionHash ? (
                          <code className="text-xs bg-slate-700 px-2 py-1 rounded text-accent">
                            {drug.transactionHash.substring(0, 10)}...
                          </code>
                        ) : (
                          <span className="text-gray-500">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => handleViewDetails(drug)}
                        >
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Drug Details Modal */}
        {showDetails && selectedDrug && (
          <Card className="mt-8 border-2 border-accent">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-white">Blockchain Details - {selectedDrug.name}</h3>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setShowDetails(false)}
              >
                Close
              </Button>
            </div>

            {/* Drug Info */}
            <div className="bg-slate-700/50 rounded-lg p-6 mb-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-gray-400 mb-2 font-semibold">Drug Information</p>
                  <div className="space-y-2">
                    <p className="text-white"><span className="font-semibold">Name:</span> {selectedDrug.name}</p>
                    <p className="text-white"><span className="font-semibold">Batch:</span> {selectedDrug.batchNumber}</p>
                    <p className="text-white"><span className="font-semibold">Quantity:</span> {selectedDrug.quantity} units</p>
                    <p className="text-white"><span className="font-semibold">Status:</span> {selectedDrug.status}</p>
                  </div>
                </div>
                <div>
                  <p className="text-gray-400 mb-2 font-semibold">Timeline</p>
                  <div className="space-y-2">
                    <p className="text-white"><span className="font-semibold">Created:</span> {new Date(selectedDrug.createdAt).toLocaleString()}</p>
                    <p className="text-white"><span className="font-semibold">Last Updated:</span> {new Date(selectedDrug.updatedAt).toLocaleString()}</p>
                    <p className="text-white"><span className="font-semibold">Expiry:</span> {new Date(selectedDrug.expiryDate).toLocaleDateString()}</p>
                    <p className="text-white"><span className="font-semibold">Manufacturer:</span> {selectedDrug.manufacturerId?.organizationName}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Blockchain Transaction Hash */}
            {selectedDrug.transactionHash && (
              <div className="bg-accent/10 border border-accent rounded-lg p-4 mb-6">
                <p className="text-gray-400 mb-2 font-semibold">🔐 Blockchain Transaction Hash (Immutable)</p>
                <code className="text-accent text-sm break-all font-mono bg-slate-800 px-3 py-2 rounded block">{selectedDrug.transactionHash}</code>
              </div>
            )}

            {/* Block Number & Timeline */}
            {selectedDrug.blockNumber && (
              <div className="bg-blue-900/20 border border-blue-600 rounded-lg p-4 mb-6">
                <p className="text-blue-400 mb-2 font-semibold">📍 Block Information</p>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Block Number</p>
                    <p className="text-white text-lg font-mono">{selectedDrug.blockNumber}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Transaction confirmed on</p>
                    <p className="text-white">{new Date().toLocaleString()}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Transfer History */}
            <div>
              <h4 className="text-xl font-bold text-white mb-4">📦 Supply Chain History ({selectedDrug.transferCount} transfers)</h4>
              {selectedDrug.transferHistory && selectedDrug.transferHistory.length > 0 ? (
                <div className="space-y-4">
                  {selectedDrug.transferHistory.map((transfer, idx) => (
                    <div key={idx} className="border border-slate-600 rounded-lg p-5 bg-slate-700/30 hover:bg-slate-700/50 transition">
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center flex-col">
                          <span className="text-accent font-bold text-sm">#{idx + 1}</span>
                          <span className="text-accent text-xs">of {selectedDrug.transferCount}</span>
                        </div>
                        <div className="flex-1 space-y-3">
                          {/* Header */}
                          <p className="text-white font-bold text-lg">Transfer #{idx + 1}</p>

                          {/* From Address */}
                          <div className="bg-slate-800/50 rounded p-3 border border-slate-600 space-y-2">
                            <p className="text-gray-400 text-xs font-semibold">📤 FROM (Sender)</p>
                            {transfer.fromName && (
                              <p className="text-white font-semibold text-sm">{transfer.fromName}</p>
                            )}
                            <code className="text-accent text-xs break-all font-mono block">{transfer.from}</code>
                          </div>

                          {/* Arrow */}
                          <div className="flex justify-center py-1">
                            <svg className="w-6 h-6 text-accent" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707a1 1 0 00-1.414-1.414L11 9.586V6a1 1 0 10-2 0v3.586L7.707 8.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3z" clipRule="evenodd" />
                            </svg>
                          </div>

                          {/* To Address */}
                          <div className="bg-slate-800/50 rounded p-3 border border-slate-600 space-y-2">
                            <p className="text-gray-400 text-xs font-semibold">📥 TO (Receiver)</p>
                            {transfer.toName && (
                              <p className="text-white font-semibold text-sm">{transfer.toName}</p>
                            )}
                            <code className="text-accent text-xs break-all font-mono block">{transfer.to}</code>
                          </div>

                          {/* Details Grid */}
                          <div className="grid md:grid-cols-2 gap-3 pt-2">
                            <div className="bg-slate-800/30 rounded p-3 border border-slate-600">
                              <p className="text-gray-400 text-xs mb-1">📍 Location</p>
                              <p className="text-white font-semibold">{transfer.location}</p>
                            </div>
                            <div className="bg-slate-800/30 rounded p-3 border border-slate-600">
                              <p className="text-gray-400 text-xs mb-1">⏰ Timestamp</p>
                              <p className="text-white text-sm">{new Date(transfer.timestamp || Date.now()).toLocaleString()}</p>
                            </div>
                          </div>

                          {/* Notes */}
                          {transfer.notes && (
                            <div className="bg-yellow-900/20 border border-yellow-600 rounded p-3">
                              <p className="text-yellow-400 text-sm">📝 {transfer.notes}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 text-center py-8">No transfers yet</p>
              )}
            </div>
          </Card>
        )}
          </>
        )}
      </div>
    </div>
  );
}
