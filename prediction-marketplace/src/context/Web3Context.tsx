
"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';

const EXPECTED_CHAIN_ID = 9029; // Qubetics testnet
const CHAIN_PARAMS = {
  chainId: `0x${EXPECTED_CHAIN_ID.toString(16)}`,
  chainName: 'Qubetics Testnet',
  rpcUrls: ['https://rpc-testnet.qubetics.work'],
  nativeCurrency: {
    name: 'ETH',
    symbol: 'ETH',
    decimals: 18
  }
};

interface Web3ContextType {
  address: string | null;
  isConnected: boolean;
  balance: string;
  chainId: number | null;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  provider: ethers.BrowserProvider | null;
  signer: ethers.JsonRpcSigner | null;
  isCorrectChain: boolean;
  switchToCorrectChain: () => Promise<void>;
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined);

export function Web3Provider({ children }: { children: React.ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<string>('0');
  const [chainId, setChainId] = useState<number | null>(null);
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | null>(null);

  const isCorrectChain = chainId === EXPECTED_CHAIN_ID;

  // Initialize Provider
  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      const _provider = new ethers.BrowserProvider((window as any).ethereum);
      setProvider(_provider);
      
      // Listen for account changes
      (window as any).ethereum.on('accountsChanged', (accounts: string[]) => {
        if (accounts.length > 0) {
          setAddress(accounts[0]);
          updateBalance(_provider, accounts[0]);
        } else {
          disconnectWallet();
        }
      });

      // Listen for chain changes
      (window as any).ethereum.on('chainChanged', () => {
        window.location.reload();
      });
    }
  }, []);

  const updateBalance = async (prov: ethers.BrowserProvider, addr: string) => {
      const bal = await prov.getBalance(addr);
      setBalance(ethers.formatEther(bal));
  };

  const switchToCorrectChain = async () => {
    if (!provider || !(window as any).ethereum) return;

    try {
      // Try to switch to the chain
      await (window as any).ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: CHAIN_PARAMS.chainId }],
      });
    } catch (switchError: any) {
      // If chain doesn't exist, add it
      if (switchError.code === 4902) {
        try {
          await (window as any).ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [CHAIN_PARAMS],
          });
        } catch (addError) {
          console.error('Failed to add network', addError);
          alert('Failed to add Pstuff network to MetaMask');
        }
      } else {
        console.error('Failed to switch network', switchError);
      }
    }
  };

  const connectWallet = async () => {
    if (!provider) {
      alert("MetaMask not installed!");
      return;
    }
    try {
      const accounts = await provider.send("eth_requestAccounts", []);
      const _signer = await provider.getSigner();
      const network = await provider.getNetwork();
      
      setAddress(accounts[0]);
      setSigner(_signer);
      setChainId(Number(network.chainId));
      updateBalance(provider, accounts[0]);

      // Check if on correct chain
      if (Number(network.chainId) !== EXPECTED_CHAIN_ID) {
        const shouldSwitch = confirm(`You're connected to the wrong network (Chain ID: ${network.chainId}). Switch to Pstuff Network (Chain ID: ${EXPECTED_CHAIN_ID})?`);
        if (shouldSwitch) {
          await switchToCorrectChain();
        }
      }
    } catch (error) {
      console.error("Connection failed", error);
    }
  };

  const disconnectWallet = () => {
    setAddress(null);
    setSigner(null);
    setBalance('0');
  };

  return (
    <Web3Context.Provider value={{ 
        address, 
        isConnected: !!address, 
        balance, 
        chainId,
        connectWallet, 
        disconnectWallet,
        provider,
        signer,
        isCorrectChain,
        switchToCorrectChain
    }}>
      {children}
    </Web3Context.Provider>
  );
}

export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
};
