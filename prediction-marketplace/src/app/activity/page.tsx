"use client";

import { useEffect, useState, useMemo } from 'react';
import { User, Bet, Market, Transaction } from '@/lib/types';
import Link from 'next/link';
import { useWeb3 } from '@/context/Web3Context';

interface ActivityData {
    user: User;
    activeBets: Bet[];
    history: Bet[];
    transactions: Transaction[];
}

export default function ActivityPage() {
    const { isConnected, address } = useWeb3();
    const [data, setData] = useState<ActivityData | null>(null);
    const [markets, setMarkets] = useState<Market[]>([]);
    const [loading, setLoading] = useState(true);
    const [mounted, setMounted] = useState(false);
    const [activeTab, setActiveTab] = useState<'predictions' | 'transactions'>('predictions');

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

        fetch('/api/markets')
            .then(res => res.json())
            .then(setMarkets);
    }, [address, mounted]);

    if (!mounted) return null;

    if (loading) return <div className="text-center py-20 text-gray-400">Loading activity...</div>;

    if (!isConnected && !data?.user) {
        return (
            <div className="max-w-4xl mx-auto py-20 text-center space-y-4">
                <h1 className="text-2xl font-bold text-gray-100">Please Connect Your Wallet</h1>
                <p className="text-gray-400">You need to be connected to view your activity history.</p>
                <Link href="/" className="inline-block bg-blue-600 px-6 py-2 rounded-lg font-bold">Back to Markets</Link>
            </div>
        );
    }

    const predictions = data?.history || [];
    const transactions = data?.transactions || [];

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h1 className="text-3xl font-bold text-gray-100 flex items-center gap-3">
                   📜 Activity History
                </h1>
                
                <div className="flex bg-gray-900/50 p-1 rounded-lg border border-gray-800">
                    <button 
                        onClick={() => setActiveTab('predictions')}
                        className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'predictions' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                    >
                        Predictions
                    </button>
                    <button 
                        onClick={() => setActiveTab('transactions')}
                        className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'transactions' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                    >
                        Transactions
                    </button>
                </div>
            </div>

            <div className="bg-[#1a1b1e] border border-gray-800 rounded-xl overflow-hidden shadow-2xl">
                {activeTab === 'predictions' ? (
                    <div className="divide-y divide-gray-800">
                        <div className="bg-gray-900/50 px-6 py-4 flex justify-between text-sm font-medium text-gray-400">
                            <span>Event</span>
                            <div className="flex gap-16 px-4">
                                <span>Position</span>
                                <span>Status</span>
                            </div>
                        </div>
                        {predictions.length > 0 ? (
                            predictions.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).map(bet => {
                                const market = markets.find(m => m.id === bet.marketId);
                                return (
                                    <div key={bet.id} className="px-6 py-5 flex items-center justify-between hover:bg-gray-800/30 transition-all group">
                                        <div className="flex items-center gap-4 flex-1">
                                            <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center text-xl shadow-inner group-hover:bg-gray-700 transition-colors">
                                                {bet.status === 'WON' ? '🏆' : bet.status === 'LOST' ? '📉' : '⏳'}
                                            </div>
                                            <div>
                                                <Link href={`/market/${bet.marketId}`} className="font-bold text-gray-100 hover:text-blue-400 transition-colors line-clamp-1">
                                                    {market?.question || `Market #${bet.marketId}`}
                                                </Link>
                                                <div className="text-xs text-gray-500 mt-1">
                                                    {new Date(bet.timestamp).toLocaleString()}
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-center gap-12 text-sm">
                                            <div className="w-24 text-right">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${bet.type === 'YES' ? 'bg-blue-900/30 text-blue-400' : 'bg-red-900/30 text-red-400'}`}>
                                                    {bet.type}
                                                </span>
                                                <span className="ml-2 font-mono text-gray-300">${bet.amount}</span>
                                            </div>
                                            <div className="w-20 text-right">
                                                {bet.status === 'WON' ? (
                                                    <span className="text-green-400 font-bold">WON</span>
                                                ) : bet.status === 'LOST' ? (
                                                    <span className="text-red-400 font-bold">LOST</span>
                                                ) : (
                                                    <span className="text-yellow-500 font-bold">ACTIVE</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="p-20 text-center text-gray-500">
                                <div className="text-4xl mb-4">📉</div>
                                <p>No prediction history yet.</p>
                                <Link href="/" className="text-blue-400 hover:underline mt-2 inline-block">Explore markets</Link>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="divide-y divide-gray-800">
                        <div className="bg-gray-900/50 px-6 py-4 flex justify-between text-sm font-medium text-gray-400">
                            <span>Activity</span>
                            <span>Amount</span>
                        </div>
                        {transactions.length > 0 ? (
                            transactions.map(tx => (
                                <div key={tx.id} className="px-6 py-5 flex items-center justify-between hover:bg-gray-800/30 transition-all group">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
                                            tx.type === 'WIN' ? 'bg-green-900/20 text-green-400 border border-green-800/30' : 
                                            tx.type === 'BET' ? 'bg-blue-900/20 text-blue-400 border border-blue-800/30' : 
                                            'bg-gray-800 text-gray-400 border border-gray-700/30'
                                        }`}>
                                            {tx.type === 'WIN' ? '💰' : tx.type === 'BET' ? '📉' : '🔄'}
                                        </div>
                                        <div>
                                            <div className="font-bold text-gray-100">{tx.description}</div>
                                            <div className="text-xs text-gray-500 mt-1">{new Date(tx.timestamp).toLocaleString()}</div>
                                        </div>
                                    </div>
                                    <div className={`font-mono font-bold ${tx.amount > 0 ? 'text-green-400' : 'text-red-400'}`}>
                                        {tx.amount > 0 ? '+' : ''}${Math.abs(tx.amount).toFixed(2)}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="p-20 text-center text-gray-500">
                                <div className="text-4xl mb-4">🏦</div>
                                <p>No transactions found.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
