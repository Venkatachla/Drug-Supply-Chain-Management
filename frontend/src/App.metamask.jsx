/**
 * MetaMask Frontend Integration Example
 * Complete working example for integrating MetaMask into your React app
 */

import React, { useEffect, useState } from 'react';
import { metaMaskProvider } from './utils/metamask';
import { MetaMaskConnection } from './pages/MetaMaskConnection';
import { MetaMaskTransactionForm } from './components/MetaMaskTransactionForm';
import toast from 'react-hot-toast';

/**
 * Main App Component with MetaMask Integration
 */
export function App() {
  const [isMetaMaskConnected, setIsMetaMaskConnected] = useState(false);
  const [userAccount, setUserAccount] = useState(null);
  const [accountBalance, setAccountBalance] = useState(null);
  const [chainId, setChainId] = useState(null);

  // Initialize MetaMask on app load
  useEffect(() => {
    initializeMetaMask();
  }, []);

  /**
   * Initialize MetaMask connection
   */
  const initializeMetaMask = async () => {
    try {
      // Check if MetaMask is installed
      if (!window.ethereum) {
        console.warn('MetaMask not installed');
        return;
      }

      // Try to connect to existing MetaMask connection
      try {
        const accounts = await window.ethereum.request({
          method: 'eth_accounts',
        });

        if (accounts.length > 0) {
          // Already connected
          await metaMaskProvider.init();
          const account = metaMaskProvider.getAccount();
          const balance = await metaMaskProvider.getBalance();
          const networkInfo = await metaMaskProvider.getNetworkInfo();

          setUserAccount(account);
          setAccountBalance(balance);
          setChainId(networkInfo.chainId);
          setIsMetaMaskConnected(true);

          console.log('✅ MetaMask already connected:', account);
        }
      } catch (error) {
        console.log('No existing MetaMask connection');
      }

      // Listen for account changes
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          setUserAccount(accounts[0]);
          toast.success(`Account switched to ${accounts[0].slice(0, 10)}...`);
        } else {
          setIsMetaMaskConnected(false);
          setUserAccount(null);
        }
      });

      // Listen for chain changes
      window.ethereum.on('chainChanged', (chainId) => {
        setChainId(parseInt(chainId, 16));
        toast.success(`Network switched to Chain ID: ${parseInt(chainId, 16)}`);
        window.location.reload();
      });
    } catch (error) {
      console.error('MetaMask initialization error:', error);
    }
  };

  /**
   * Connect to MetaMask
   */
  const connectMetaMask = async () => {
    try {
      const account = await metaMaskProvider.init();
      const balance = await metaMaskProvider.getBalance();
      const networkInfo = await metaMaskProvider.getNetworkInfo();

      setUserAccount(account);
      setAccountBalance(balance);
      setChainId(networkInfo.chainId);
      setIsMetaMaskConnected(true);

      toast.success('✅ MetaMask connected successfully!');
    } catch (error) {
      toast.error(`Connection failed: ${error.message}`);
      console.error(error);
    }
  };

  /**
   * Disconnect MetaMask (local only - MetaMask doesn't truly disconnect)
   */
  const disconnectMetaMask = () => {
    metaMaskProvider.disconnect();
    setIsMetaMaskConnected(false);
    setUserAccount(null);
    setAccountBalance(null);
    setChainId(null);
    toast.success('✅ MetaMask disconnected');
  };

  // If not connected, show connection page
  if (!isMetaMaskConnected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
        <div className="max-w-md mx-auto text-center">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">🦊 Connect MetaMask</h1>
          <p className="text-gray-600 mb-8">
            Drug Supply Chain requires MetaMask for secure blockchain transactions
          </p>

          <button
            onClick={connectMetaMask}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg mb-4 transition"
          >
            Connect MetaMask
          </button>

          <p className="text-sm text-gray-600 mt-8">
            Don't have MetaMask? Install from{' '}
            <a
              href="https://metamask.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              metamask.io
            </a>
          </p>
        </div>
      </div>
    );
  }

  // Connected - show main app
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with wallet info */}
      <header className="bg-blue-600 text-white p-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">🏥 Drug Supply Chain</h1>
            <p className="text-blue-100">Powered by MetaMask & Blockchain</p>
          </div>

          <div className="text-right">
            <p className="text-sm mb-2">
              📍 Wallet: {userAccount?.slice(0, 10)}...{userAccount?.slice(-8)}
            </p>
            <p className="text-sm mb-2">💰 Balance: {accountBalance?.toFixed(4)} ETH</p>
            <p className="text-sm mb-2">🔗 Chain ID: {chainId}</p>
            <button
              onClick={disconnectMetaMask}
              className="mt-2 bg-red-500 hover:bg-red-600 px-4 py-2 rounded text-sm font-semibold transition"
            >
              Disconnect
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto p-8">
        {/* Show transaction component */}
        <MetaMaskTransactionForm />

        {/* Demo sections */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Your Account */}
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-xl font-bold text-gray-800 mb-4">📍 Your Account</h2>
            <div className="font-mono text-sm text-blue-600 break-all p-4 bg-blue-50 rounded">
              {userAccount}
            </div>
            <button
              onClick={() => {
                navigator.clipboard.writeText(userAccount);
                toast.success('Copied!');
              }}
              className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded transition"
            >
              📋 Copy Address
            </button>
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-xl font-bold text-gray-800 mb-4">📊 Stats</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Balance:</span>
                <span className="font-bold">{accountBalance?.toFixed(4)} ETH</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Chain:</span>
                <span className="font-bold">{chainId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className="font-bold text-green-600">✅ Connected</span>
              </div>
            </div>
          </div>

          {/* Help */}
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-xl font-bold text-gray-800 mb-4">❓ Need Help?</h2>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>✓ Check METAMASK_QUICK_START.md</li>
              <li>✓ Read METAMASK_INTEGRATION_GUIDE.md</li>
              <li>✓ Get test ETH from faucet</li>
              <li>✓ Contact support</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
