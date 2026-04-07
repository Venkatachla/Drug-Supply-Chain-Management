import React, { useState } from 'react';
import { Wallet, Loader } from 'lucide-react';
import blockchainService from '../services/blockchain';
import { useAuth } from '../hooks/useAuth';
import { truncateAddress } from '../utils/helpers';
import toast from 'react-hot-toast';

export function WalletConnect() {
  const { walletAddress, verifyWallet, user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [account, setAccount] = useState(walletAddress);
  const [isMetaMaskAvailable] = useState(() => blockchainService.isMetaMaskAvailable());

  const handleConnect = async () => {
    try {
      setLoading(true);
      const result = await blockchainService.connectWallet();
      
      if (result.success) {
        setAccount(result.account);
        // Verify with backend
        await verifyWallet(result.account);
        toast.success('Wallet connected successfully!');
      } else if (result.isOptional) {
        // MetaMask not installed - this is optional, don't show error
        toast.info('💡 Tip: MetaMask is optional. Use email/password to login.');
      } else {
        toast.error(result.error || 'Failed to connect wallet');
      }
    } catch (error) {
      console.error('Connect wallet error:', error);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      blockchainService.disconnect();
      setAccount(null);
      toast.success('Wallet disconnected');
    } catch (error) {
      toast.error('Failed to disconnect');
    }
  };

  if (user?.isBlockchainVerified && account) {
    return (
      <div className="flex items-center gap-3 bg-success/20 border border-success px-4 py-2 rounded">
        <Wallet className="w-5 h-5 text-success" />
        <span className="text-success font-medium">{truncateAddress(account)}</span>
        <button
          onClick={handleDisconnect}
          className="text-sm text-success hover:text-success/80 transition"
        >
          Disconnect
        </button>
      </div>
    );
  }

  // Only show wallet connect button if MetaMask is available
  if (!isMetaMaskAvailable) {
    return null; // MetaMask optional - don't show button if not available
  }

  return (
    <button
      onClick={handleConnect}
      disabled={loading}
      className="flex items-center gap-2 px-4 py-2 rounded bg-accent hover:bg-accent/80 text-primary transition disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? (
        <>
          <Loader className="w-5 h-5 animate-spin" />
          Connecting...
        </>
      ) : (
        <>
          <Wallet className="w-5 h-5" />
          Connect Wallet
        </>
      )}
    </button>
  );
}
