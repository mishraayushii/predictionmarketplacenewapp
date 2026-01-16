"use client";

import { use, useState, useEffect } from 'react';
import Image from 'next/image';
import { Market } from '@/lib/types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import MarketTrends from '@/components/MarketTrends';
import { useToast } from '@/components/ToastProvider';
import { useWeb3 } from '@/context/Web3Context';
import { ethers } from 'ethers';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/lib/contract';

// Helper to fetch data (simulating client-side fetch for dynamic ID)
// Real app would use Server Components + generateStaticParams or standard fetch
// For this demo, we'll fetch from API
async function getMarket(id: string): Promise<Market | null> {
  try {
    const res = await fetch(`/api/markets/${id}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    return null;
  }
}

export default function MarketPage({ params }: { params: Promise<{ id: string }> }) {
  // Unwrap params using React.use() or await in async component
  // Since we are "use client" for interactivity, we need to handle async params carefully or use useEffect
  // Next.js 15: params is a Promise.
  const router = useRouter();
  const { isConnected, address, signer, isCorrectChain } = useWeb3();
  const { showToast } = useToast();
  
  const [marketId, setMarketId] = useState<string | null>(null);
  const [market, setMarket] = useState<Market | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedOption, setSelectedOption] = useState<'yes' | 'no' | null>(null);
  const [amount, setAmount] = useState<string>('');
  const [isTrading, setIsTrading] = useState(false);
  const [isClaiming, setIsClaiming] = useState(false);
  const [userBet, setUserBet] = useState<{amount: number, type: 'YES' | 'NO'} | null>(null);
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setMounted(true);
    params.then(p => {
        setMarketId(p.id);
        getMarket(p.id).then(data => {
            setMarket(data);
            setLoading(false);
        });
    });
  }, [params]);


  if (!mounted || loading) return <div className="text-center py-20 animate-pulse text-gray-400">Loading market...</div>;
  if (!market) return <div className="text-center py-20 text-red-500">Market not found</div>;

  const isResolved = market.status === 'RESOLVED';
  const isExpired = new Date(market.endTime) <= now;
  const canTrade = !isResolved && !isExpired;

  const handleTrade = async () => {
    if (!selectedOption || !amount) {
      showToast('Please select an option and enter amount', 'error');
      return;
    }

    if (!isConnected) {
      showToast('Please connect your wallet first', 'error');
      return;
    }

    if (!isCorrectChain) {
      showToast('Please switch to Qubetics Testnet', 'error');
      return;
    }

    if (!signer) {
      showToast('Wallet not connected properly', 'error');
      return;
    }
    
    setIsTrading(true);

    try {
        // Create contract instance
        const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
        
        // Convert amount to Wei (ETH has 18 decimals)
        const amountInWei = ethers.parseEther(amount);
        
        // Market ID from URL (1-indexed in contract)
        const onChainMarketId = parseInt(market.id);
        
        // Call placeBet on smart contract
        const isYes = selectedOption === 'yes';
        
        showToast(`Sending transaction to blockchain...`, 'info');
        
        const tx = await contract.placeBet(onChainMarketId, isYes, { 
          value: amountInWei 
        });
        
        showToast(`Transaction sent! Waiting for confirmation...`, 'info');
        
        // Wait for transaction to be mined
        const receipt = await tx.wait();
        
        // Sync with local DB
        try {
            await fetch('/api/trade', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    marketId: market.id,
                    type: selectedOption.toUpperCase(),
                    amount: amount,
                    userAddress: address
                })
            });
        } catch (syncError) {
            console.error('Failed to sync trade with DB:', syncError);
        }

        showToast(`✅ Bet placed successfully! ${selectedOption.toUpperCase()} $${amount}`, 'success');
        
        // Reset form
        setAmount('');
        setSelectedOption(null);
        
        // Refresh market data
        const updatedMarket = await getMarket(market.id);
        if (updatedMarket) setMarket(updatedMarket);
        
    } catch (error: any) {
        console.error('Transaction error:', error);
        
        if (error.code === 'ACTION_REJECTED') {
          showToast('Transaction cancelled', 'error');
        } else if (error.message?.includes('insufficient funds')) {
          showToast('Insufficient funds for this bet', 'error');
        } else {
          showToast(`Transaction failed: ${error.message || 'Unknown error'}`, 'error');
        }
    } finally {
      setIsTrading(false);
    }
  };

  const handleClaimWinnings = async () => {
    if (!signer || !market) return;
    
    setIsClaiming(true);
    
    try {
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      const onChainMarketId = parseInt(market.id);
      
      showToast('Claiming your winnings...', 'info');
      
      const tx = await contract.claimWinnings(onChainMarketId);
      showToast('Transaction sent! Waiting for confirmation...', 'info');
      
      await tx.wait();
      
      // Sync claim with local DB
      try {
        await fetch(`/api/markets/${onChainMarketId}/resolve`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                outcome: market.outcome,
                userAddress: address // Signal to backend that this specific user claimed
            })
        });
      } catch (syncError) {
        console.error('Failed to sync claim with DB:', syncError);
      }
      
      showToast('🎉 Winnings claimed successfully!', 'success');
      
      // Refresh market data
      const updatedMarket = await getMarket(market.id);
      if (updatedMarket) setMarket(updatedMarket);
    } catch (error: any) {
      console.error('Claim error:', error);
      
      if (error.code === 'ACTION_REJECTED') {
        showToast('Transaction cancelled', 'error');
      } else if (error.message?.includes('No winning bet')) {
        showToast('You don\'t have winnings to claim', 'error');
      } else {
        showToast(`Claim failed: ${error.message || 'Unknown error'}`, 'error');
      }
    } finally {
      setIsClaiming(false);
    }
  };

  // Check if user won (for display purposes)
  const userWon = market.status === 'RESOLVED' && userBet && 
    ((market.outcome && userBet.type === 'YES') || (!market.outcome && userBet.type === 'NO'));
  
  const userLost = market.status === 'RESOLVED' && userBet && 
    ((market.outcome && userBet.type === 'NO') || (!market.outcome && userBet.type === 'YES'));

  return (
    <div className="max-w-4xl mx-auto">
      <Link href="/" className="text-sm text-gray-400 hover:text-white mb-6 inline-block">
        &larr; Back to Markets
      </Link>

      <div className="bg-[#1a1b1e] border border-gray-800 rounded-2xl overflow-hidden p-6 md:p-8">
        <div className="flex flex-col md:flex-row gap-6 items-start">
           <div className="relative w-24 h-24 flex-shrink-0">
             <Image 
               src={market.image} 
               alt="icon" 
               fill 
               className="object-contain rounded-full bg-gray-900 border border-gray-700 p-2"
             />
           </div>
           <div className="flex-1">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-100 mb-2">{market.question}</h1>
              <div className="flex flex-wrap gap-2 md:gap-4 text-sm text-gray-400 mb-6">
                 <span className="bg-gray-800 px-2 py-0.5 rounded text-gray-300">{market.category}</span>
                 <span className="flex items-center gap-1.5">
                   <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                   Ends: {new Date(market.endTime).toLocaleString()}
                 </span>
              </div>

              {/* Status Banner */}
              {!canTrade && (
                <div className={`mb-6 p-4 rounded-xl border flex items-center gap-3 ${isResolved ? 'bg-green-900/20 border-green-800 text-green-400' : 'bg-yellow-900/20 border-yellow-800 text-yellow-400'}`}>
                  <span className="text-xl">{isResolved ? '✅' : '⏳'}</span>
                  <div>
                    <div className="font-bold">{isResolved ? 'Market Resolved' : 'Market Ended'}</div>
                    <div className="text-sm opacity-80">
                      {isResolved 
                        ? `This market has been finalized. Outcome: ${market.outcome ? 'YES' : 'NO'}` 
                        : 'Trading is now closed as the time limit has reached.'}
                    </div>
                  </div>
                </div>
              )}

             {/* Chart */}
             <div className="mb-8">
                <MarketTrends market={market} />
             </div>

             {/* Trading UI */}
             <div className="grid grid-cols-2 gap-4 mb-6">
               <button 
                 onClick={() => setSelectedOption('yes')}
                 className={`p-4 rounded-xl border transition-all ${selectedOption === 'yes' ? 'bg-blue-900/40 border-blue-500/50 ring-1 ring-blue-500/50' : 'bg-gray-900/50 border-gray-700 hover:border-gray-600'}`}
               >
                 <div className="text-blue-400 font-bold text-2xl mb-1">{market.yesPrice}¢</div>
                 <div className="text-gray-400 text-sm">Buy YES</div>
               </button>
               <button 
                 onClick={() => setSelectedOption('no')}
                 className={`p-4 rounded-xl border transition-all ${selectedOption === 'no' ? 'bg-red-900/40 border-red-500/50 ring-1 ring-red-500/50' : 'bg-gray-900/50 border-gray-700 hover:border-gray-600'}`}
               >
                 <div className="text-red-400 font-bold text-2xl mb-1">{market.noPrice}¢</div>
                 <div className="text-gray-400 text-sm">Buy NO</div>
               </button>
             </div>

                 {selectedOption && (
                    <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700 animate-in fade-in slide-in-from-bottom-2">
                        <label className="block text-sm text-gray-400 mb-2">Amount (USD)</label>
                        <div className="flex gap-4">
                            <div className="flex-1 relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
                                <input 
                                  type="number" 
                                  value={amount}
                                  onChange={(e) => setAmount(e.target.value)}
                                  placeholder="0.00" 
                                  className="w-full bg-gray-900 border border-gray-700 text-white pl-8 pr-4 py-2 rounded-lg focus:outline-none focus:border-blue-500"
                                />
                            </div>
                             <button 
                               onClick={handleTrade}
                               disabled={isTrading || !selectedOption || !amount || !canTrade}
                               className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-8 py-2 rounded-lg font-bold hover:shadow-[0_0_15px_rgba(37,99,235,0.5)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                             >
                                 {isTrading ? 'Processing...' : (canTrade ? 'Trade' : 'Ended')}
                             </button>
                        </div>
                    </div>
                 )}
           </div>
        </div>
      </div>
    </div>
  );
}
