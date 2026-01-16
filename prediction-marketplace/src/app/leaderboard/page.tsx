
"use client";

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import { User } from '@/lib/types';

interface LeaderboardUser extends User {
    winRate: string;
    totalBets: number;
}

export default function LeaderboardPage() {
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/leaderboard')
      .then((res) => res.json())
      .then((data) => {
        setUsers(data);
        setIsLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-black text-gray-100 font-sans selection:bg-blue-500/30">
      <Navbar />
      
      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 bg-clip-text text-transparent mb-4">
            Top Traders
          </h1>
          <p className="text-gray-400 text-lg">The most profitable predictors on the platform.</p>
        </div>

        <div className="bg-[#1a1b1e] border border-gray-800 rounded-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-500 delay-100">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-800 bg-gray-900/50">
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Rank</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Trader</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Balance</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Win Rate</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Trades</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {isLoading ? (
                   [...Array(5)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-4 w-4 bg-gray-800 rounded"></div></td>
                      <td className="px-6 py-4"><div className="h-8 w-32 bg-gray-800 rounded-full"></div></td>
                      <td className="px-6 py-4"><div className="h-4 w-20 bg-gray-800 rounded ml-auto"></div></td>
                      <td className="px-6 py-4"><div className="h-4 w-12 bg-gray-800 rounded ml-auto"></div></td>
                      <td className="px-6 py-4"><div className="h-4 w-8 bg-gray-800 rounded ml-auto"></div></td>
                    </tr>
                   ))
                ) : (
                  users.map((user, index) => (
                    <tr 
                        key={user.id} 
                        className={`hover:bg-gray-800/30 transition-colors ${index < 3 ? 'bg-gradient-to-r from-yellow-900/10 to-transparent' : ''}`}
                    >
                      <td className="px-6 py-4 text-sm font-medium">
                        {index === 0 && <span className="text-2xl">🥇</span>}
                        {index === 1 && <span className="text-2xl">🥈</span>}
                        {index === 2 && <span className="text-2xl">🥉</span>}
                        {index > 2 && <span className="text-gray-500">#{index + 1}</span>}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <img className="h-10 w-10 full rounded-full border border-gray-700 mr-3" src={user.avatar} alt="" />
                          <div>
                            <div className="font-bold text-white">{user.username}</div>
                            {index === 0 && <div className="text-[10px] text-yellow-500 font-mono uppercase tracking-widest">Grand Champion</div>}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right text-sm font-mono text-green-400 font-bold">
                        ${user.balance.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right text-sm text-gray-300">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${parseFloat(user.winRate) >= 50 ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>
                            {user.winRate}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right text-sm text-gray-500">
                        {user.totalBets}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
