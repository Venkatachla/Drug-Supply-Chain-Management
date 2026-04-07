/**
 * React Hook for MetaMask Integration
 * Usage: const { account, balance, connectWallet, sendTransaction } = useMetaMask()
 */

import { useState, useEffect, useCallback } from 'react';
import MetaMaskService from '../services/metaMaskService';

const useMetaMask = () => {
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [network, setNetwork] = useState(null);

  const wallet = new MetaMaskService();

  /**
   * Check if MetaMask is installed
   */
  const checkMetaMask = useCallback(async () => {
    const installed = await wallet.isMetaMaskInstalled();
    if (!installed) {
      setError('MetaMask not installed. Please install MetaMask extension');
    }
    return installed;
  }, []);

  /**
   * Connect to wallet
   */
  const connectWallet = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const connected = await checkMetaMask();
      if (!connected) return false;

      const result = await wallet.connectWallet();

      if (result.success) {
        setAccount(result.account);
        setIsConnected(true);

        // Get balance
        const balanceResult = await wallet.getBalance();
        if (balanceResult.success) {
          setBalance(balanceResult.balance);
        }

        // Get network
        const networkResult = await wallet.getCurrentNetwork();
        if (networkResult.success) {
          setNetwork({
            chainId: networkResult.chainId,
            name: networkResult.name
          });
        }

        return true;
      } else {
        setError(result.error);
        return false;
      }
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  }, [checkMetaMask]);

  /**
   * Disconnect wallet
   */
  const disconnectWallet = useCallback(() => {
    wallet.disconnectWallet();
    setAccount(null);
    setBalance(null);
    setIsConnected(false);
    setNetwork(null);
  }, []);

  /**
   * Send ETH transaction
   */
  const sendEthTransaction = useCallback(
    async (toAddress, amountEth) => {
      try {
        setLoading(true);
        setError(null);

        if (!isConnected) {
          throw new Error('Wallet not connected');
        }

        const result = await wallet.sendEthTransaction(toAddress, amountEth);

        if (result.success) {
          // Update balance after transaction
          const balanceResult = await wallet.getBalance();
          if (balanceResult.success) {
            setBalance(balanceResult.balance);
          }
        } else {
          setError(result.error);
        }

        return result;
      } catch (err) {
        setError(err.message);
        return { success: false, error: err.message };
      } finally {
        setLoading(false);
      }
    },
    [isConnected]
  );

  /**
   * Sign message
   */
  const signMessage = useCallback(
    async (message) => {
      try {
        setLoading(true);
        setError(null);

        if (!isConnected) {
          throw new Error('Wallet not connected');
        }

        const result = await wallet.signMessage(message);

        if (!result.success) {
          setError(result.error);
        }

        return result;
      } catch (err) {
        setError(err.message);
        return { success: false, error: err.message };
      } finally {
        setLoading(false);
      }
    },
    [isConnected]
  );

  /**
   * Switch network
   */
  const switchNetwork = useCallback(async (chainId) => {
    try {
      setLoading(true);
      setError(null);

      const result = await wallet.switchNetwork(chainId);

      if (result.success) {
        setNetwork({
          chainId: chainId,
          name: 'Custom Network'
        });
      } else {
        setError(result.error);
      }

      return result;
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Refresh balance
   */
  const refreshBalance = useCallback(async () => {
    if (!isConnected) return;

    try {
      const result = await wallet.getBalance();
      if (result.success) {
        setBalance(result.balance);
      }
    } catch (err) {
      console.error('Failed to refresh balance:', err);
    }
  }, [isConnected]);

  /**
   * Get transaction history
   */
  const getTransactionHistory = useCallback(
    async (limit = 10) => {
      try {
        if (!isConnected) {
          throw new Error('Wallet not connected');
        }

        const result = await wallet.getTransactionHistory(limit);
        return result;
      } catch (err) {
        setError(err.message);
        return { success: false, error: err.message };
      }
    },
    [isConnected]
  );

  /**
   * Estimate gas cost
   */
  const estimateGas = useCallback(
    async (toAddress, amountEth) => {
      try {
        if (!isConnected) {
          throw new Error('Wallet not connected');
        }

        const result = await wallet.estimateGasEth(toAddress, amountEth);
        return result;
      } catch (err) {
        return { success: false, error: err.message };
      }
    },
    [isConnected]
  );

  /**
   * Setup event listeners
   */
  useEffect(() => {
    if (isConnected) {
      wallet.onAccountsChanged((newAccount) => {
        setAccount(newAccount);
        if (!newAccount) {
          setIsConnected(false);
        }
      });

      wallet.onChainChanged((chainId) => {
        setNetwork((prev) => ({
          ...prev,
          chainId: chainId
        }));
      });
    }

    return () => {
      wallet.removeListeners();
    };
  }, [isConnected]);

  return {
    // State
    account,
    balance,
    isConnected,
    loading,
    error,
    network,

    // Methods
    connectWallet,
    disconnectWallet,
    sendEthTransaction,
    signMessage,
    switchNetwork,
    refreshBalance,
    getTransactionHistory,
    estimateGas,
    checkMetaMask
  };
};

export default useMetaMask;
