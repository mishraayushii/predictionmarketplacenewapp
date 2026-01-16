"use client";

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useWeb3 } from '@/context/Web3Context';

export default function Navbar() {
  const { isConnected, address, balance, connectWallet, disconnectWallet, isCorrectChain, switchToCorrectChain } = useWeb3();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  const formattedAddress = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : '';
  const avatarUrl = address ? `https://api.dicebear.com/7.x/identicon/svg?seed=${address}` : '';

  if (!mounted) return (
    <nav className="sticky top-0 z-50 border-b border-gray-800 bg-black/50 backdrop-blur-md h-16">
      <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
        <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          Decentralized Market
        </Link>
      </div>
    </nav>
  );

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-800">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-md" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              Decentralized Market
            </Link>
            <div className="hidden md:block ml-10">
              <div className="flex items-baseline space-x-4">
                <Link href="/" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium">
                  Markets
                </Link>
                <Link href="/leaderboard" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium">
                  Leaderboard
                </Link>
                <Link href="/portfolio" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium">
                  Portfolio
                </Link>
                <Link href="/activity" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium">
                  Activity
                </Link>
                {/* Admin Link temporarily hidden or should be protected by address check */}
              </div>
            </div>
          </div>
          <div>
            {isConnected ? (
              <div className="flex items-center gap-4">
                  {/* Chain Indicator */}
                  {!isCorrectChain && (
                    <button
                      onClick={switchToCorrectChain}
                      className="flex items-center gap-2 bg-red-900/30 border border-red-700 px-3 py-1.5 rounded-lg text-red-400 text-xs font-medium hover:bg-red-900/50 transition-colors"
                    >
                      <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                      Wrong Network - Click to Switch
                    </button>
                  )}

                  <div className="relative">
                      <div className="flex items-center bg-gray-800 rounded-full border border-gray-700 overflow-hidden">
                        <span className="px-3 py-1.5 text-sm text-gray-300 font-mono">${parseFloat(balance).toFixed(2)}</span>
                      </div>
                 </div>
                 
                 {/* User Dropdown */}
                 <div className="relative">
                    <button 
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="flex items-center gap-2 focus:outline-none"
                    >
                        <img 
                            src={avatarUrl} 
                            className={`w-9 h-9 rounded-full border-2 transition-all ${isDropdownOpen ? 'border-blue-500' : 'border-gray-600 hover:border-gray-400'}`} 
                            alt="avatar"
                        />
                    </button>

                    {isDropdownOpen && (
                        <>
                            <div 
                                className="fixed inset-0 z-10" 
                                onClick={() => setIsDropdownOpen(false)} 
                            />
                            <div className="absolute right-0 mt-2 w-56 bg-[#1a1b1e] border border-gray-800 rounded-xl shadow-2xl overflow-hidden z-20 animate-in fade-in slide-in-from-top-2 duration-200">
                                <div className="px-4 py-3 border-b border-gray-800 bg-gray-900/50">
                                    <div className="text-sm text-white font-bold">Wallet Connected</div>
                                    <div className="text-xs text-gray-500 truncate">{formattedAddress}</div>
                                </div>
                                <div className="py-1">
                                    {/* Link moved to main nav */}
                                </div>
                                <div className="border-t border-gray-800 py-1">
                                    <button 
                                        onClick={() => { disconnectWallet(); setIsDropdownOpen(false); }} 
                                        className="block w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-red-900/20 transition-colors"
                                    >
                                        Disconnect
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                 </div>
              </div>
            ) : (
              <div className="flex gap-4">
                  <button
                    onClick={connectWallet}
                    className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-[0_0_15px_rgba(234,88,12,0.5)] flex items-center gap-2"
                  >
                    <span>🦊</span> Connect Wallet
                  </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
