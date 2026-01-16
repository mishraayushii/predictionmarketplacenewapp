
"use client";

import { Market } from '@/lib/types';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface MarketTrendsProps {
    market: Market;
}

export default function MarketTrends({ market }: MarketTrendsProps) {
    // Simulate historical data based on current odds
    // In a real app, this would come from an API
    const data = [
        { time: '12:00', yes: market.yesPrice * 0.9, no: market.noPrice * 1.1 },
        { time: '13:00', yes: market.yesPrice * 0.95, no: market.noPrice * 1.05 },
        { time: '14:00', yes: market.yesPrice * 0.8, no: market.noPrice * 1.2 },
        { time: '15:00', yes: market.yesPrice * 1.1, no: market.noPrice * 0.9 },
        { time: '16:00', yes: market.yesPrice, no: market.noPrice },
    ];

    return (
        <div className="bg-[#1a1b1e] border border-gray-800 rounded-xl p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-gray-200 mb-4">Price History (24h)</h3>
            <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id="colorYes" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="colorNo" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <XAxis dataKey="time" hide />
                        <YAxis hide domain={[0, 1]} />
                        <Tooltip 
                            contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                            itemStyle={{ fontSize: '12px' }}
                        />
                        <Area type="monotone" dataKey="yes" stroke="#10b981" fillOpacity={1} fill="url(#colorYes)" strokeWidth={2} name="Yes Price" />
                        <Area type="monotone" dataKey="no" stroke="#ef4444" fillOpacity={1} fill="url(#colorNo)" strokeWidth={2} name="No Price" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
            <div className="flex justify-between mt-4 text-xs text-gray-500">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                    <span>Yes ({market.yesPrice}¢)</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-red-500"></div>
                    <span>No ({market.noPrice}¢)</span>
                </div>
            </div>
        </div>
    );
}
