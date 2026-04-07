import React, { useState } from 'react';
import { Card, Button, Badge, Alert, Loading } from '../components/UI';
import { Input } from '../components/Form';
import { QRScanner } from '../components/QRScanner';
import { TemperatureChart, DrugStatusTimeline, StatisticsCard } from '../components/Charts';
import { drugAPI, iotAPI } from '../services/api';
import { CheckCircle, AlertCircle, Scan } from 'lucide-react';
import toast from 'react-hot-toast';

export function DrugVerificationPage() {
  const [drugId, setDrugId] = useState('');
  const [drug, setDrug] = useState(null);
  const [verification, setVerification] = useState(null);
  const [temperatureLogs, setTemperatureLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);

  const handleVerifyDrug = async (e) => {
    e.preventDefault();
    if (!drugId.trim()) {
      toast.error('Please enter a Drug ID or Batch Number');
      return;
    }

    try {
      setLoading(true);
      
      // Get drug details
      const drugResponse = await drugAPI.getDrugDetails(drugId);
      setDrug(drugResponse.data);

      // Verify drug
      const verifyResponse = await drugAPI.verifyDrug(drugId);
      setVerification(verifyResponse.data);

      // Get temperature logs
      try {
        const tempResponse = await iotAPI.getTemperatureHistory(drugId);
        setTemperatureLogs(tempResponse.data);
      } catch (error) {
        console.log('No temperature data available');
      }

      toast.success('Drug verified successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to verify drug');
      setDrug(null);
      setVerification(null);
    } finally {
      setLoading(false);
    }
  };

  const handleQRScan = (qrValue) => {
    setDrugId(qrValue);
    setShowQRScanner(false);
    // Auto-verify
    setTimeout(() => {
      handleVerifyDrug({ preventDefault: () => {} });
    }, 500);
  };

  return (
    <div className="min-h-screen bg-primary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-4xl font-bold text-white mb-8">Verify Drug Authenticity</h1>

        {/* Verification Form */}
        <Card className="mb-8">
          <form onSubmit={handleVerifyDrug} className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-1">
                <Input
                  label="Drug ID or Batch Number"
                  value={drugId}
                  onChange={(e) => setDrugId(e.target.value)}
                  placeholder="Enter Drug ID or scan QR code"
                />
              </div>
              <div className="flex items-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowQRScanner(true)}
                  className="flex items-center gap-2"
                >
                  <Scan className="w-5 h-5" />
                  Scan QR
                </Button>
                <Button type="submit" variant="primary" loading={loading}>
                  Verify
                </Button>
              </div>
            </div>
          </form>
        </Card>

        {showQRScanner && (
          <QRScanner onScan={handleQRScan} onClose={() => setShowQRScanner(false)} />
        )}

        {/* Verification Results */}
        {verification && drug && (
          <>
            <div className="grid md:grid-cols-2 gap-8 mb-8">
              {/* Summary Card */}
              <Card>
                <div className="flex items-center gap-4 mb-6">
                  {verification.isAuthentic ? (
                    <div className="bg-success/20 rounded-full p-3">
                      <CheckCircle className="w-8 h-8 text-success" />
                    </div>
                  ) : (
                    <div className="bg-danger/20 rounded-full p-3">
                      <AlertCircle className="w-8 h-8 text-danger" />
                    </div>
                  )}
                  <div>
                    <h2 className="text-2xl font-bold text-white">
                      {verification.isAuthentic ? 'Authentic Drug' : 'Alert: Unverified'}
                    </h2>
                    <p className="text-gray-400">Status Verification Result</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="border-t border-slate-700 pt-4">
                    <p className="text-gray-400 text-sm mb-1">Drug Name</p>
                    <p className="text-white font-medium">{drug.name}</p>
                  </div>
                  <div className="border-t border-slate-700 pt-4">
                    <p className="text-gray-400 text-sm mb-1">Batch Number</p>
                    <p className="text-white font-medium">{drug.batchNumber}</p>
                  </div>
                  <div className="border-t border-slate-700 pt-4">
                    <p className="text-gray-400 text-sm mb-1">Manufacturer</p>
                    <p className="text-white font-medium">
                      {drug.manufacturerId}
                    </p>
                  </div>
                </div>
              </Card>

              {/* Status Card */}
              <div className="space-y-4">
                <Card>
                  <h3 className="text-lg font-semibold text-white mb-4">Verification Status</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-slate-700/50 rounded">
                      <span className="text-gray-300">Authentic</span>
                      <Badge variant={verification.isAuthentic ? 'success' : 'error'}>
                        {verification.isAuthentic ? 'Verified' : 'Not Verified'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-slate-700/50 rounded">
                      <span className="text-gray-300">Expiry Status</span>
                      <Badge variant={verification.isExpired ? 'error' : 'success'}>
                        {verification.isExpired ? 'Expired' : 'Valid'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-slate-700/50 rounded">
                      <span className="text-gray-300">Recall Status</span>
                      <Badge variant={verification.isRecalled ? 'error' : 'success'}>
                        {verification.isRecalled ? 'Recalled' : 'Not Recalled'}
                      </Badge>
                    </div>
                  </div>
                </Card>

                {!verification.isAuthentic && (
                  <Alert
                    title="Warning"
                    message="This drug could not be verified. Please do not use it and contact the relevant authorities."
                    variant="error"
                  />
                )}

                {verification.isRecalled && (
                  <Alert
                    title="Recalled"
                    message="This drug batch has been recalled. Please discontinue use immediately."
                    variant="error"
                  />
                )}
              </div>
            </div>

            {/* Drug Details */}
            <Card className="mb-8">
              <h3 className="text-lg font-semibold text-white mb-4">Drug Details</h3>
              <div className="grid md:grid-cols-3 gap-6">
                <StatisticsCard title="Quantity" value={drug.quantity} unit="units" />
                <StatisticsCard
                  title="Manufacturing Date"
                  value={new Date(drug.manufacturingDate).toLocaleDateString()}
                  color="info"
                />
                <StatisticsCard
                  title="Expiry Date"
                  value={new Date(drug.expiryDate).toLocaleDateString()}
                  color={verification.isExpired ? 'danger' : 'success'}
                />
              </div>
            </Card>

            {/* Temperature Monitoring */}
            {temperatureLogs.length > 0 && (
              <Card className="mb-8">
                <h3 className="text-lg font-semibold text-white mb-4">
                  Temperature Monitoring
                </h3>
                <TemperatureChart data={temperatureLogs} />
              </Card>
            )}

            {/* Transfer History */}
            {drug.transferHistory && drug.transferHistory.length > 0 && (
              <Card>
                <h3 className="text-lg font-semibold text-white mb-4">Supply Chain History</h3>
                <DrugStatusTimeline transfers={drug.transferHistory} />
              </Card>
            )}
          </>
        )}

        {!verification && !loading && (
          <Card>
            <div className="text-center py-12">
              <AlertCircle className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">
                Enter a Drug ID or scan a QR code to verify authenticity
              </p>
            </div>
          </Card>
        )}

        {loading && (
          <Card>
            <div className="flex justify-center py-12">
              <Loading size="lg" />
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
