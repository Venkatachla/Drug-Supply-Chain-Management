import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, Loading } from './UI';
import { Clock, Hash, TrendingDown, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import { drugAPI } from '../services/api';

export function BlockExplorer() {
  const [blocks, setBlocks] = useState([]);
  const [selectedBlock, setSelectedBlock] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterHash, setFilterHash] = useState('');
  const [stats, setStats] = useState({
    totalBlocks: 0,
    totalTransactions: 0,
    totalTransfers: 0,
  });

  useEffect(() => {
    fetchBlockchainData();
  }, []);

  const fetchBlockchainData = async () => {
    try {
      setLoading(true);
      // Fetch all drugs to get transaction history
      const response = await drugAPI.getAllDrugs();
      const drugs = Array.isArray(response.data.data) ? response.data.data : [];

      // Group transactions by block
      const blockMap = new Map();
      let txCount = 0;
      let transferCount = 0;

      drugs.forEach(drug => {
        if (drug.transactionHash) {
          txCount++;
          // Create block entries (simulated with tx hash batches)
          const blockNum = parseInt(drug.drugId) % 1000; // Simple block number based on drugId
          
          if (!blockMap.has(blockNum)) {
            blockMap.set(blockNum, {
              blockNumber: blockNum,
              timestamp: new Date(drug.createdAt).getTime() / 1000,
              transactions: [],
              gasUsed: 0,
              totalTransfers: 0,
            });
          }

          const block = blockMap.get(blockNum);
          block.transactions.push({
            hash: drug.transactionHash,
            from: 'manufacturer',
            to: drug.currentOwnerId ? 'distributor' : 'unknown',
            drugName: drug.name,
            batchNumber: drug.batchNumber,
            quantity: drug.quantity,
            status: drug.status,
            gasUsed: 21000 + Math.random() * 100000,
          });
          block.gasUsed += block.transactions[block.transactions.length - 1].gasUsed;
          
          if (drug.transferHistory) {
            block.totalTransfers += drug.transferHistory.length;
            transferCount += drug.transferHistory.length;
          }
        }
      });

      // Convert map to sorted array
      const blockList = Array.from(blockMap.values()).sort((a, b) => b.blockNumber - a.blockNumber);

      setBlocks(blockList);
      setStats({
        totalBlocks: blockList.length,
        totalTransactions: txCount,
        totalTransfers: transferCount,
      });
    } catch (error) {
      toast.error('Failed to fetch blockchain data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredBlocks = blocks.filter(block => {
    if (!filterHash) return true;
    return block.transactions.some(tx => 
      tx.hash.toLowerCase().includes(filterHash.toLowerCase())
    );
  });

  const formatGas = (gas) => {
    if (gas > 1000000) return (gas / 1000000).toFixed(2) + 'M';
    if (gas > 1000) return (gas / 1000).toFixed(2) + 'K';
    return gas.toFixed(0);
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleString();
  };

  return (
    <div className="min-h-screen bg-primary p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Blockchain Block Explorer</h1>
          <p className="text-gray-400">Drug Supply Chain Transfer Blocks & Transactions</p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <Card className="bg-slate-800/50">
            <div className="flex items-center gap-3">
              <Hash className="w-8 h-8 text-blue-400" />
              <div>
                <p className="text-gray-400 text-sm">Total Blocks</p>
                <p className="text-3xl font-bold text-white">{stats.totalBlocks}</p>
              </div>
            </div>
          </Card>
          <Card className="bg-slate-800/50">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-green-400" />
              <div>
                <p className="text-gray-400 text-sm">Transactions</p>
                <p className="text-3xl font-bold text-white">{stats.totalTransactions}</p>
              </div>
            </div>
          </Card>
          <Card className="bg-slate-800/50">
            <div className="flex items-center gap-3">
              <TrendingDown className="w-8 h-8 text-purple-400" />
              <div>
                <p className="text-gray-400 text-sm">Total Transfers</p>
                <p className="text-3xl font-bold text-white">{stats.totalTransfers}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Search */}
        <Card className="mb-8">
          <input
            type="text"
            placeholder="Search by transaction hash..."
            value={filterHash}
            onChange={(e) => setFilterHash(e.target.value)}
            className="w-full px-4 py-3 bg-slate-700 text-white rounded border border-slate-600 focus:border-accent focus:outline-none"
          />
        </Card>

        {/* Blocks List */}
        {loading ? (
          <Loading size="lg" />
        ) : filteredBlocks.length === 0 ? (
          <Card>
            <p className="text-gray-400 text-center py-12">No blocks found</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredBlocks.map((block) => (
              <Card 
                key={block.blockNumber} 
                className={`cursor-pointer transition hover:border-accent ${
                  selectedBlock?.blockNumber === block.blockNumber ? 'border-accent' : ''
                }`}
                onClick={() => setSelectedBlock(selectedBlock?.blockNumber === block.blockNumber ? null : block)}
              >
                {/* Block Header */}
                <div className="flex items-start justify-between mb-4 pb-4 border-b border-slate-700">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="info">Block #{block.blockNumber}</Badge>
                      <Badge variant="success">{block.transactions.length} Transactions</Badge>
                      <Badge variant="warning">{block.totalTransfers} Transfers</Badge>
                    </div>
                    <p className="text-gray-400 text-sm flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      {formatTime(block.timestamp)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-400 text-sm mb-1">Gas Used</p>
                    <p className="text-accent font-mono text-lg">{formatGas(block.gasUsed)}</p>
                  </div>
                </div>

                {/* Transactions - Expanded */}
                {selectedBlock?.blockNumber === block.blockNumber && (
                  <div className="space-y-4 mt-4">
                    {block.transactions.map((tx, idx) => (
                      <div key={idx} className="bg-slate-800 rounded p-5 border border-slate-600 space-y-4">
                        {/* Transaction Number & Status */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-accent/20 rounded-full flex items-center justify-center">
                              <span className="text-accent font-bold text-sm">#{idx + 1}</span>
                            </div>
                            <p className="text-white font-semibold">Transaction {idx + 1}</p>
                          </div>
                          <Badge variant={tx.status === 'TRANSFERRED' ? 'success' : 'warning'}>
                            {tx.status}
                          </Badge>
                        </div>

                        {/* Drug Information */}
                        <div className="bg-slate-700/30 rounded p-3 border border-slate-600">
                          <p className="text-gray-300 text-xs mb-2 font-semibold">💊 DRUG TRANSFERRED</p>
                          <div className="grid md:grid-cols-3 gap-2 text-sm">
                            <div>
                              <p className="text-gray-400 text-xs">Drug Name</p>
                              <p className="text-white font-semibold">{tx.drugName}</p>
                            </div>
                            <div>
                              <p className="text-gray-400 text-xs">Batch</p>
                              <p className="text-white font-semibold">{tx.batchNumber}</p>
                            </div>
                            <div>
                              <p className="text-gray-400 text-xs">Quantity</p>
                              <p className="text-white font-semibold">{tx.quantity} units</p>
                            </div>
                          </div>
                        </div>

                        {/* Transaction Hash */}
                        <div className="bg-slate-700/30 rounded p-3 border border-slate-600">
                          <p className="text-gray-400 text-xs mb-2 font-semibold">🔐 TRANSACTION HASH</p>
                          <code className="text-accent text-xs break-all font-mono bg-slate-800 px-2 py-2 rounded block">
                            {tx.hash}
                          </code>
                        </div>

                        {/* From/To Addresses */}
                        <div className="bg-slate-700/30 rounded p-3 border border-slate-600">
                          <p className="text-gray-400 text-xs mb-3 font-semibold">📤 TRANSFER DETAILS</p>
                          <div className="space-y-2">
                            <div>
                              <p className="text-gray-400 text-xs mb-1">From (Sender)</p>
                              <p className="text-white text-sm font-mono bg-slate-800 px-2 py-1 rounded">
                                {tx.from}
                              </p>
                            </div>
                            <div className="flex justify-center py-1">
                              <svg className="w-5 h-5 text-accent" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707a1 1 0 00-1.414-1.414L11 9.586V6a1 1 0 10-2 0v3.586L7.707 8.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3z" clipRule="evenodd" />
                              </svg>
                            </div>
                            <div>
                              <p className="text-gray-400 text-xs mb-1">To (Receiver)</p>
                              <p className="text-white text-sm font-mono bg-slate-800 px-2 py-1 rounded">
                                {tx.to}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Gas & Timestamp */}
                        <div className="grid md:grid-cols-2 gap-3">
                          <div className="bg-slate-700/30 rounded p-3 border border-slate-600">
                            <p className="text-gray-400 text-xs mb-1">⛽ Gas Used</p>
                            <p className="text-accent font-mono text-lg">{formatGas(tx.gasUsed)}</p>
                          </div>
                          <div className="bg-slate-700/30 rounded p-3 border border-slate-600">
                            <p className="text-gray-400 text-xs mb-1">📍 Block</p>
                            <p className="text-white font-semibold">Block #{block.blockNumber}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Collapsed View */}
                {selectedBlock?.blockNumber !== block.blockNumber && (
                  <div className="text-xs text-gray-500">
                    Click to view {block.transactions.length} transaction{block.transactions.length !== 1 ? 's' : ''}
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}

        {/* Refresh Button */}
        <div className="mt-8 flex justify-center">
          <Button variant="primary" onClick={fetchBlockchainData}>
            🔄 Refresh Blockchain Data
          </Button>
        </div>
      </div>
    </div>
  );
}

export default BlockExplorer;
