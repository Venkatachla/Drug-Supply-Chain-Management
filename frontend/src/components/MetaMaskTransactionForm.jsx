/**
 * MetaMask Smart Contract Transaction Component
 * Handles creating and transferring drugs using MetaMask-signed transactions
 */

import React, { useState, useContext } from 'react';
import toast from 'react-hot-toast';
import { metaMaskProvider } from '../utils/metamask';
import { AuthContext } from '../context/AuthContext';

export function MetaMaskTransactionForm() {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [selectedTab, setSelectedTab] = useState('create'); // 'create' or 'transfer'
  const [formData, setFormData] = useState({
    // Create drug batch
    drugName: '',
    batchNumber: '',
    expiryDate: '',
    quantity: '',
    ipfsHash: '',

    // Transfer drug
    drugId: '',
    recipientAddress: '',
    location: '',
    notes: '',
  });
  const [gasEstimate, setGasEstimate] = useState(null);
  const [txHash, setTxHash] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /**
   * Prepare and estimate gas for creating drug batch
   */
  const prepareDrugBatchTx = async () => {
    try {
      setLoading(true);

      const response = await fetch('/api/metamask/prepare-drug-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          walletAddress: metaMaskProvider.getAccount(),
          name: formData.drugName,
          batchNumber: formData.batchNumber,
          expiryDate: formData.expiryDate,
          quantity: formData.quantity,
          ipfsHash: formData.ipfsHash,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error);
      }

      setGasEstimate(data);
      toast.success('Gas estimated! Ready to sign transaction.');

      return data;
    } catch (error) {
      toast.error(`Preparation failed: ${error.message}`);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Create drug batch via MetaMask
   */
  const createDrugBatchViaMetaMask = async () => {
    try {
      setLoading(true);

      // Step 1: Prepare transaction data
      const preparedTx = await prepareDrugBatchTx();
      if (!preparedTx) return;

      // Step 2: Get gas price
      const signer = metaMaskProvider.signer;
      const gasPrice = await metaMaskProvider.provider.getGasPrice();

      // Step 3: Create transaction object for user to sign
      const txObject = {
        to: preparedTx.txData.to,
        data: preparedTx.txData.data,
        from: metaMaskProvider.getAccount(),
        gasLimit: (BigInt(preparedTx.gasEstimate) * BigInt(120)) / BigInt(100), // Add 20% buffer
        gasPrice: gasPrice,
      };

      // Step 4: User signs transaction in MetaMask
      toast.loading('⏳ Please approve transaction in MetaMask...');

      const signedTx = await signer.signTransaction(txObject);

      // Step 5: Send signed transaction to backend
      const submitResponse = await fetch('/api/metamask/create-drug-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          walletAddress: metaMaskProvider.getAccount(),
          name: formData.drugName,
          batchNumber: formData.batchNumber,
          expiryDate: formData.expiryDate,
          quantity: formData.quantity,
          ipfsHash: formData.ipfsHash,
          signedTxData: signedTx,
        }),
      });

      const submitData = await submitResponse.json();

      if (!submitData.success) {
        throw new Error(submitData.error);
      }

      setTxHash(submitData.transactionHash);
      toast.dismiss();
      toast.success(`✅ Drug batch created! TX: ${submitData.transactionHash.slice(0, 10)}...`);

      // Reset form
      setFormData({
        drugName: '',
        batchNumber: '',
        expiryDate: '',
        quantity: '',
        ipfsHash: '',
        drugId: '',
        recipientAddress: '',
        location: '',
        notes: '',
      });
    } catch (error) {
      toast.dismiss();
      toast.error(`Transaction failed: ${error.message}`);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Transfer drug via MetaMask
   */
  const transferDrugViaMetaMask = async () => {
    try {
      setLoading(true);

      const signer = metaMaskProvider.signer;
      const contract = new ethers.Contract(
        process.env.REACT_APP_CONTRACT_ADDRESS,
        process.env.REACT_APP_CONTRACT_ABI,
        signer
      );

      // Prepare transfer data
      const txData = contract.interface.encodeFunctionData('transferDrugOwnership', [
        formData.drugId,
        formData.recipientAddress,
      ]);

      // Get gas estimate
      const gasPrice = await metaMaskProvider.provider.getGasPrice();
      const gasEstimate = await metaMaskProvider.provider.estimateGas({
        to: process.env.REACT_APP_CONTRACT_ADDRESS,
        data: txData,
        from: metaMaskProvider.getAccount(),
      });

      // Create transaction object
      const txObject = {
        to: process.env.REACT_APP_CONTRACT_ADDRESS,
        data: txData,
        from: metaMaskProvider.getAccount(),
        gasLimit: (gasEstimate * BigInt(120)) / BigInt(100),
        gasPrice: gasPrice,
      };

      // User signs in MetaMask
      toast.loading('⏳ Please approve transfer in MetaMask...');
      const signedTx = await signer.signTransaction(txObject);

      // Submit to backend
      const response = await fetch('/api/metamask/transfer-drug', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          walletAddress: metaMaskProvider.getAccount(),
          drugId: formData.drugId,
          toAddress: formData.recipientAddress,
          location: formData.location,
          notes: formData.notes,
          status: 'IN_TRANSIT',
          signedTxData: signedTx,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error);
      }

      setTxHash(data.transactionHash);
      toast.dismiss();
      toast.success(`✅ Drug transferred! TX: ${data.transactionHash.slice(0, 10)}...`);

      // Reset form
      setFormData({
        drugName: '',
        batchNumber: '',
        expiryDate: '',
        quantity: '',
        ipfsHash: '',
        drugId: '',
        recipientAddress: '',
        location: '',
        notes: '',
      });
    } catch (error) {
      toast.dismiss();
      toast.error(`Transfer failed: ${error.message}`);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">🌀 MetaMask Transactions</h1>
          <p className="text-gray-600">Secure blockchain transactions powered by your wallet</p>
        </div>

        {/* Wallet Info Card */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8 border-l-4 border-blue-500">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">📍 Connected Wallet</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Wallet Address (ID):</p>
              <p className="font-mono text-blue-600 truncate">{metaMaskProvider.getAccount()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">User Role:</p>
              <p className="font-semibold text-gray-800">{user?.role || 'Unknown'}</p>
            </div>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setSelectedTab('create')}
            className={`px-6 py-3 rounded-lg font-semibold transition ${
              selectedTab === 'create'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-800 border-2 border-gray-300 hover:border-blue-500'
            }`}
          >
            ➕ Create Drug Batch
          </button>
          <button
            onClick={() => setSelectedTab('transfer')}
            className={`px-6 py-3 rounded-lg font-semibold transition ${
              selectedTab === 'transfer'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-800 border-2 border-gray-300 hover:border-blue-500'
            }`}
          >
            ➡️ Transfer Drug
          </button>
        </div>

        {/* Create Drug Form */}
        {selectedTab === 'create' && (
          <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Create Drug Batch</h2>

            <div className="space-y-4">
              <input
                type="text"
                name="drugName"
                placeholder="Drug Name"
                value={formData.drugName}
                onChange={handleInputChange}
                className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 outline-none"
              />
              <input
                type="text"
                name="batchNumber"
                placeholder="Batch Number"
                value={formData.batchNumber}
                onChange={handleInputChange}
                className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 outline-none"
              />
              <input
                type="date"
                name="expiryDate"
                value={formData.expiryDate}
                onChange={handleInputChange}
                className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 outline-none"
              />
              <input
                type="number"
                name="quantity"
                placeholder="Quantity"
                value={formData.quantity}
                onChange={handleInputChange}
                className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 outline-none"
              />
              <input
                type="text"
                name="ipfsHash"
                placeholder="IPFS Hash (optional)"
                value={formData.ipfsHash}
                onChange={handleInputChange}
                className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 outline-none"
              />
            </div>

            {gasEstimate && (
              <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 mt-6">
                <p className="text-sm text-gray-700">
                  <strong>Gas Estimate:</strong> {gasEstimate.gasEstimate} units
                  <br />
                  <strong>Gas Price:</strong> {gasEstimate.gasPriceGwei} Gwei
                </p>
              </div>
            )}

            {txHash && (
              <div className="bg-green-50 border-l-4 border-green-500 p-4 mt-6">
                <p className="text-sm text-gray-700">
                  <strong>✅ Transaction Successful!</strong>
                  <br />
                  Transaction Hash: {txHash}
                </p>
              </div>
            )}

            <button
              onClick={createDrugBatchViaMetaMask}
              disabled={loading}
              className="w-full mt-6 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg transition"
            >
              {loading ? '⏳ Processing...' : '🦊 Sign & Create in MetaMask'}
            </button>
          </div>
        )}

        {/* Transfer Drug Form */}
        {selectedTab === 'transfer' && (
          <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Transfer Drug</h2>

            <div className="space-y-4">
              <input
                type="text"
                name="drugId"
                placeholder="Drug ID / Batch Number"
                value={formData.drugId}
                onChange={handleInputChange}
                className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 outline-none"
              />
              <input
                type="text"
                name="recipientAddress"
                placeholder="Recipient Wallet Address (0x...)"
                value={formData.recipientAddress}
                onChange={handleInputChange}
                className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 outline-none"
              />
              <input
                type="text"
                name="location"
                placeholder="Current Location"
                value={formData.location}
                onChange={handleInputChange}
                className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 outline-none"
              />
              <textarea
                name="notes"
                placeholder="Transfer notes"
                value={formData.notes}
                onChange={handleInputChange}
                rows="3"
                className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 outline-none"
              />
            </div>

            {txHash && (
              <div className="bg-green-50 border-l-4 border-green-500 p-4 mt-6">
                <p className="text-sm text-gray-700">
                  <strong>✅ Transfer Successful!</strong>
                  <br />
                  Transaction Hash: {txHash}
                </p>
              </div>
            )}

            <button
              onClick={transferDrugViaMetaMask}
              disabled={loading}
              className="w-full mt-6 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg transition"
            >
              {loading ? '⏳ Processing...' : '🦊 Sign & Transfer in MetaMask'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
