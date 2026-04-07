import React, { useState, useEffect } from 'react';
import { metaMaskProvider } from '../utils/metamask';
import toast from 'react-hot-toast';

export function MetaMaskConnection() {
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [chainId, setChainId] = useState(null);

  // Connect to MetaMask on component mount
  useEffect(() => {
    checkAndConnect();
  }, []);

  const checkAndConnect = async () => {
    try {
      if (account) return;
      
      setIsConnecting(true);

      // Initialize MetaMask
      const acc = await metaMaskProvider.init();
      setAccount(acc);

      // Get balance
      const bal = await metaMaskProvider.getBalance();
      setBalance(bal);

      // Get network info
      const network = await metaMaskProvider.getNetworkInfo();
      setChainId(network.chainId);

      // Listen for account changes
      metaMaskProvider.onAccountChange((newAccount) => {
        setAccount(newAccount);
        toast.success(`Account changed to ${newAccount?.slice(0, 10)}...`);
      });

      // Listen for chain changes
      metaMaskProvider.onChainChange((newChainId) => {
        setChainId(newChainId);
        toast.success(`Network switched to Chain ID: ${newChainId}`);
      });

      toast.success('✅ MetaMask Connected Successfully!');
    } catch (error) {
      toast.error(`Connection failed: ${error.message}`);
      console.error(error);
    } finally {
      setIsConnecting(false);
    }
  };

  const copyAddress = () => {
    if (account) {
      navigator.clipboard.writeText(account);
      toast.success('📋 Wallet address copied!');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <div className="text-center mb-8">
            <img src="/metamask-logo.png" alt="MetaMask" className="w-16 h-16 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-800">MetaMask Connect</h1>
            <p className="text-gray-600 mt-2">Drug Supply Chain Authentication</p>
          </div>

          {account ? (
            <div className="space-y-4">
              {/* Wallet ID Section */}
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <p className="text-sm text-gray-600 mb-2">Your Wallet ID (Account Address):</p>
                <div
                  onClick={copyAddress}
                  className="bg-white p-3 rounded font-mono text-sm text-blue-600 hover:bg-blue-100 cursor-pointer truncate transition"
                  title={account}
                >
                  {account}
                </div>
                <p className="text-xs text-gray-500 mt-2">Click to copy</p>
              </div>

              {/* Full Address Display */}
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <p className="text-sm font-semibold text-gray-700 mb-2">Where to find this ID:</p>
                <ol className="text-sm text-gray-600 space-y-2 list-decimal list-inside">
                  <li>Open MetaMask extension</li>
                  <li>Look at the top showing "Account 1"</li>
                  <li>Click to copy address</li>
                </ol>
              </div>

              {/* Balance Section */}
              {balance && (
                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                  <p className="text-sm text-gray-600">Balance:</p>
                  <p className="text-2xl font-bold text-green-600">{parseFloat(balance).toFixed(4)} ETH</p>
                </div>
              )}

              {/* Chain Info */}
              {chainId && (
                <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                  <p className="text-sm text-gray-600">Connected Network:</p>
                  <p className="text-lg font-semibold text-purple-600">Chain ID: {chainId}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {chainId === 1 && 'Ethereum Mainnet'}
                    {chainId === 11155111 && 'Sepolia Testnet'}
                    {chainId === 5 && 'Goerli Testnet'}
                    {chainId === 137 && 'Polygon Mainnet'}
                    {chainId === 80001 && 'Mumbai Testnet'}
                    {chainId === 31337 && 'Local Hardhat Network'}
                  </p>
                </div>
              )}

              {/* Status Badge */}
              <div className="bg-green-100 border border-green-400 rounded-lg p-4 text-center">
                <p className="text-green-700 font-semibold">✅ Connected</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <button
                onClick={checkAndConnect}
                disabled={isConnecting}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg transition"
              >
                {isConnecting ? '⏳ Connecting...' : '🦊 Connect MetaMask'}
              </button>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-800">
                  <strong>⚠️ Heads up:</strong> Make sure MetaMask extension is installed in your browser!
                </p>
              </div>
            </div>
          )}

          {/* Info Box */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <h3 className="font-semibold text-gray-800 mb-2">💡 What is Wallet ID?</h3>
            <p className="text-sm text-gray-600">
              Your Wallet ID is your unique account address on the blockchain. It starts with "0x" followed by 40 hexadecimal characters. Use this ID to:
            </p>
            <ul className="text-sm text-gray-600 mt-2 space-y-1 list-disc list-inside">
              <li>Send and receive transactions</li>
              <li>Identify yourself in the supply chain</li>
              <li>View your transaction history</li>
              <li>Access your digital assets and tokens</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-gray-600 text-sm">
          <p>🔒 Your private keys are never shared with our application</p>
          <p>All transactions are secured by MetaMask</p>
        </div>
      </div>
    </div>
  );
}
