"use client";

import { useEffect, useState } from 'react';
import { User, Bet, Market } from '@/lib/types';
import Link from 'next/link';
import { useWeb3 } from '@/context/Web3Context';
import { useMemo } from 'react';

interface PortfolioData {
    user: User;
    activeBets: Bet[];
    history: Bet[];
}

export default function PortfolioPage() {
  const { isConnected, address, balance: web3Balance } = useWeb3();
  const [data, setData] = useState<PortfolioData | null>(null);
  const [markets, setMarkets] = useState<Market[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const url = address ? `/api/user?address=${address}` : '/api/user';
    fetch(url)
      .then(res => {
          if (res.ok) return res.json();
          throw new Error('Unauthorized');
      })
      .then(data => {
        setData(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });

    // Fetch Markets to resolve names
    fetch('/api/markets')
        .then(res => res.json())
        .then(setMarkets);
  }, [address, mounted]);

  const avatarUrl = useMemo(() => {
    if (data?.user?.avatar) return data.user.avatar;
    if (address) return `https://api.dicebear.com/7.x/identicon/svg?seed=${address}`;
    return 'https://api.dicebear.com/7.x/avataaars/svg?seed=fallback';
  }, [data?.user?.avatar, address]);

  if (loading) return <div className="text-center py-20 text-gray-400">Loading portfolio...</div>;

  if (!isConnected && !data?.user) {
    return (
        <div className="max-w-4xl mx-auto py-20 text-center space-y-4">
            <h1 className="text-2xl font-bold text-gray-100">Please Connect Your Wallet</h1>
            <p className="text-gray-400">You need to be connected to view your portfolio and active positions.</p>
            <Link href="/" className="inline-block bg-blue-600 px-6 py-2 rounded-lg font-bold">Back to Markets</Link>
        </div>
    );
  }

  const displayName = data?.user?.username || (address ? `${address.slice(0, 6)}...${address.slice(-4)}` : 'Guest');
  const displayBalance = web3Balance || (data?.user?.balance?.toString() || '0');
  const activeBets = data?.activeBets || [];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
         <div className="flex items-center gap-4">
            <img src={avatarUrl} alt="avatar" className="w-16 h-16 rounded-full border-2 border-blue-500 bg-gray-900 p-1" />
            <div>
                <h1 className="text-3xl font-bold text-gray-100">{displayName}</h1>
                <div className="text-gray-400 text-sm">{data?.user?.email || 'Authenticated via Web3'}</div>
            </div>
         </div>
         <div className="text-right">
             <div className="text-sm text-gray-400">Total Balance</div>
             <div className="text-2xl font-bold text-white">${parseFloat(displayBalance).toFixed(2)}</div>
         </div>
      </div>

      <div className="bg-[#1a1b1e] border border-gray-800 rounded-xl overflow-hidden">
         <div className="p-4 border-b border-gray-800 font-bold text-lg">Active Positions</div>
         <table className="w-full text-left">
            <thead className="bg-gray-900/50 text-gray-400 text-sm">
                <tr>
                    <th className="px-6 py-4 font-medium">Market</th>
                    <th className="px-6 py-4 font-medium">Position</th>
                    <th className="px-6 py-4 font-medium">Entry Price</th>
                    <th className="px-6 py-4 font-medium">Pot. Return</th>
                    <th className="px-6 py-4 font-medium text-right">Status</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
                {activeBets.map((bet) => {
                    const market = markets.find(m => m.id === bet.marketId);
                    
                    return (
                        <tr key={bet.id} className="group hover:bg-gray-900/30 transition-colors">
                            <td className="px-6 py-4">
                                <Link href={`/market/${bet.marketId}`} className="hover:text-blue-400 transition-colors">
                                   {market?.question || 'Unknown Market'}
                                </Link>
                            </td>
                            <td className="px-6 py-4">
                                <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${bet.type === 'YES' ? 'bg-blue-900/30 text-blue-400' : 'bg-red-900/30 text-red-400'}`}>
                                    {bet.type}
                                </span>
                                <span className="ml-2 text-gray-300">${bet.amount}</span>
                            </td>
                            <td className="px-6 py-4 text-gray-400">{bet.priceAtBet}¢</td>
                            <td className="px-6 py-4 text-green-400 font-mono">?</td> 
                            <td className="px-6 py-4 font-medium text-right text-yellow-500">
                                ACTIVE
                            </td>
                        </tr>
                    );
                })}
            </tbody>
         </table>
         {activeBets.length === 0 && (
             <div className="p-8 text-center text-gray-500">
                 No active bets.
             </div>
         )}
      </div>
    </div>
  );
}
