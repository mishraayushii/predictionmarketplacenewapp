"use client";

import { useEffect, useState } from 'react';
import { Market } from '@/lib/types';
import MarketCard from '@/components/MarketCard';

export default function Home() {
  const [markets, setMarkets] = useState<Market[]>([]);
  const [allMarkets, setAllMarkets] = useState<Market[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    fetch('/api/markets')
      .then(res => res.json())
      .then(data => {
          setAllMarkets(data);
          setMarkets(data);
      });
  }, []);

  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
      let filtered = [...allMarkets];
      
      // Filter out expired or resolved markets
      filtered = filtered.filter(m => {
          const isExpired = new Date(m.endTime) <= now;
          const isResolved = m.status === 'RESOLVED';
          return !isExpired && !isResolved;
      });

      // Search & Category Filter
      if (category !== 'All') {
          filtered = filtered.filter(m => m.category === category);
      }
      if (search) {
          filtered = filtered.filter(m => m.question.toLowerCase().includes(search.toLowerCase()));
      }
      
      // Sort
      if (sortBy === 'ending') {
          filtered.sort((a, b) => new Date(a.endDate).getTime() - new Date(b.endDate).getTime());
      } else if (sortBy === 'liquidity') {
          filtered.sort((a, b) => b.liquidity - a.liquidity);
      } else {
          // Newest (Default) - Assuming existing order is newest First or ID based. 
          // If allMarkets isn't sorted, we might need a createdAt field, but for now we'll revers array or assume ID.
          // Let's assume ID is string but chronologically added.
          filtered.sort((a, b) => b.id.localeCompare(a.id)); 
      }

      setMarkets(filtered);
  }, [search, category, sortBy, allMarkets]);
  
  const categories = ['All', 'Crypto', 'Sports', 'Science', 'Gaming', 'Politics'];
  
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          Prediction Markets
        </h1>
        <p className="text-gray-400 text-lg">
          Trade on the outcome of future events.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 justify-between items-center sticky top-20 z-40 bg-[#0d0d10]/95 py-4 backdrop-blur">
         <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 no-scrollbar">
             {categories.map(c => (
                 <button 
                    key={c}
                    onClick={() => setCategory(c)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${category === c ? 'bg-white text-black' : 'bg-[#1a1b1e] text-gray-400 hover:bg-gray-800'}`}
                 >
                     {c}
                 </button>
             ))}
         </div>
         <div className="flex gap-3 w-full md:w-auto">
             <select 
                title="Sort By"
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-[#1a1b1e] border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-300 focus:border-gray-600 outline-none"
             >
                 <option value="newest">Newest</option>
                 <option value="ending">Ending Soon</option>
                 <option value="liquidity">Highest Liquidity</option>
             </select>
             <input 
                placeholder="Search..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full md:w-48 bg-[#1a1b1e] border border-gray-800 rounded-lg px-4 py-2 text-white focus:border-gray-600 outline-none"
             />
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {markets.map((market) => (
          <MarketCard key={market.id} market={market} />
        ))}
      </div>
    </div>
  );
}
