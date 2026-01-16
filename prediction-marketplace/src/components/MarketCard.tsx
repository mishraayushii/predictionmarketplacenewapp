import Link from 'next/link';
import { Market } from '@/lib/types';
import Image from 'next/image';

import { useState, useEffect } from 'react';

interface MarketCardProps {
  market: Market;
}

export default function MarketCard({ market }: MarketCardProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="bg-[#1a1b1e] border border-gray-800 rounded-xl h-[120px] animate-pulse" />;

  return (
    <Link href={`/market/${market.id}`} className="block group">
      <div className="bg-[#1a1b1e] border border-gray-800 rounded-xl overflow-hidden hover:border-gray-600 transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,0,0,0.5)]">
        <div className="p-4 flex gap-4">
          <div className="relative w-16 h-16 flex-shrink-0">
             <Image 
               src={market.image} 
               alt="icon" 
               fill 
               className="object-contain rounded-full bg-gray-900 border border-gray-700 p-1"
             />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-100 group-hover:text-blue-400 transition-colors leading-tight mb-2">
              {market.question}
            </h3>
             <div className="flex items-center text-xs text-gray-400 mb-4 gap-2">
                <span className="bg-gray-800 px-2 py-0.5 rounded text-gray-300">{market.category}</span>
                <span>• Vol: ${market.volume.toLocaleString()}</span>
             </div>
            
            <div className="grid grid-cols-2 gap-3 mt-auto">
              <div className="bg-blue-900/20 border border-blue-900/50 rounded-lg p-2 text-center group-hover:bg-blue-900/30 transition-colors">
                <div className="text-blue-200 font-bold text-lg">{market.yesPrice}¢</div>
                <div className="text-blue-400 text-xs uppercase font-semibold tracking-wider">Yes</div>
              </div>
              <div className="bg-red-900/20 border border-red-900/50 rounded-lg p-2 text-center group-hover:bg-red-900/30 transition-colors">
                <div className="text-red-200 font-bold text-lg">{market.noPrice}¢</div>
                <div className="text-red-400 text-xs uppercase font-semibold tracking-wider">No</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
