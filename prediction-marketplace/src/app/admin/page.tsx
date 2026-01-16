"use client";

import { useEffect, useState } from 'react';
import { Market } from '@/lib/types';
import { useWeb3 } from '@/context/Web3Context';
import { ethers } from 'ethers';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/lib/contract';

export default function AdminPage() {
    const [markets, setMarkets] = useState<Market[]>([]);
    const { signer, isConnected } = useWeb3();
    const [resolving, setResolving] = useState<string | null>(null);
    const [mounted, setMounted] = useState(false);
    const [now, setNow] = useState(new Date());

    useEffect(() => {
        setMounted(true);
        fetch('/api/markets').then(res => res.json()).then(setMarkets);
        const timer = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const handleResolve = async (marketId: string, outcome: boolean) => {
        if (!signer || !isConnected) {
            alert('Please connect your wallet');
            return;
        }

        const confirmed = confirm(
            `Resolve market as ${outcome ? 'YES' : 'NO'}?\n\nThis cannot be undone!`
        );
        
        if (!confirmed) return;

        setResolving(marketId);

        try {
            const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
            const onChainId = parseInt(marketId);
            
            const tx = await contract.resolveMarket(onChainId, outcome);
            alert('Transaction sent! Waiting for confirmation...');
            
            await tx.wait();
            
            // Sync with local DB
            await fetch(`/api/markets/${marketId}/resolve`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ outcome })
            });

            alert(`✅ Market resolved as ${outcome ? 'YES' : 'NO'}!`);
            
            // Refresh markets
            const updated = await fetch('/api/markets').then(res => res.json());
            setMarkets(updated);
        } catch (error: any) {
            console.error(error);
            alert(`Failed: ${error.message || 'Unknown error'}`);
        } finally {
            setResolving(null);
        }
    };

    if (!mounted) return <div className="max-w-6xl mx-auto p-8 text-white">Loading...</div>;

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>

            {/* Resolve Markets Section */}
            <div className="bg-[#1a1b1e] p-6 rounded-xl border border-gray-800">
                <h2 className="text-xl font-bold mb-4 text-white">Resolve Markets</h2>
                
                {!isConnected && (
                    <div className="text-yellow-500 mb-4 p-4 bg-yellow-900/20 rounded border border-yellow-700">
                        ⚠️ Connect your wallet to resolve markets
                    </div>
                )}

                <div className="space-y-4">
                    {markets.filter(m => m.status !== 'RESOLVED').map(market => {
                        const hasEnded = new Date(market.endTime) <= now;
                        const timeRemaining = new Date(market.endTime).getTime() - now.getTime();
                        const days = Math.floor(timeRemaining / (1000 * 60 * 60 * 24));
                        const hours = Math.floor((timeRemaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                        const mins = Math.floor((timeRemaining % (1000 * 60 * 60)) / (1000 * 60));
                        const secs = Math.floor((timeRemaining % (1000 * 60)) / 1000);
                        
                        return (
                            <div key={market.id} className="bg-gray-900 p-4 rounded-lg border border-gray-700">
                                <div className="flex justify-between items-start gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            <h3 className="font-bold text-white">{market.question}</h3>
                                            {hasEnded ? (
                                                <span className="bg-green-900/40 text-green-400 text-[10px] uppercase px-2 py-0.5 rounded border border-green-700">Ready to Resolve</span>
                                            ) : (
                                                <span className="bg-yellow-900/40 text-yellow-400 text-[10px] uppercase px-2 py-0.5 rounded border border-yellow-700">Waiting for End</span>
                                            )}
                                        </div>
                                        <div className="text-sm text-gray-400 space-y-1">
                                            <div>Market ID: {market.id}</div>
                                            <div>YES Pool: ${market.totalYesAmount} | NO Pool: ${market.totalNoAmount}</div>
                                            <div className="flex items-center gap-2">
                                                <span>Ends: {new Date(market.endTime).toLocaleString()}</span>
                                                {!hasEnded && (
                                                    <span className="text-blue-400 font-mono text-xs">
                                                        ({days > 0 ? `${days}d ` : ''}{hours}h {mins}m {secs}s remaining)
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleResolve(market.id, true)}
                                            disabled={resolving === market.id || !hasEnded}
                                            title={!hasEnded ? "Market has not ended yet" : ""}
                                            className="bg-green-600 hover:bg-green-700 disabled:opacity-30 disabled:cursor-not-allowed text-white px-4 py-2 rounded font-bold transition-colors text-sm"
                                        >
                                            {resolving === market.id ? '...' : 'Resolve YES'}
                                        </button>
                                        <button
                                            onClick={() => handleResolve(market.id, false)}
                                            disabled={resolving === market.id || !hasEnded}
                                            title={!hasEnded ? "Market has not ended yet" : ""}
                                            className="bg-red-600 hover:bg-red-700 disabled:opacity-30 disabled:cursor-not-allowed text-white px-4 py-2 rounded font-bold transition-colors text-sm"
                                        >
                                            {resolving === market.id ? '...' : 'Resolve NO'}
                                        </button>
                                    </div>
                                </div>
                                {!hasEnded && (
                                    <div className="mt-3 text-[10px] text-gray-500 italic">
                                        * Resolution button will enable automatically once the market expires.
                                    </div>
                                )}
                            </div>
                        );
                    })}
                    
                    {markets.filter(m => m.status !== 'RESOLVED').length === 0 && (
                        <div className="text-center text-gray-500 py-8">
                            No markets to resolve
                        </div>
                    )}
                </div>
            </div>

            {/* Resolved Markets */}
            <div className="bg-[#1a1b1e] p-6 rounded-xl border border-gray-800">
                <h2 className="text-xl font-bold mb-4 text-white">Resolved Markets</h2>
                <div className="space-y-3">
                    {markets.filter(m => m.status === 'RESOLVED').map(market => (
                        <div key={market.id} className="bg-gray-900 p-4 rounded-lg border border-gray-700">
                            <div className="flex justify-between items-center">
                                <div>
                                    <h3 className="font-bold text-white">{market.question}</h3>
                                    <div className="text-sm text-gray-400 mt-1">
                                        Outcome: <span className={market.outcome ? 'text-green-400' : 'text-red-400'}>
                                            {market.outcome ? 'YES' : 'NO'}
                                        </span>
                                    </div>
                                </div>
                                <span className="text-xs text-gray-500">Market #{market.id}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
