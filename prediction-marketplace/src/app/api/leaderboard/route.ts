
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
    // In a real app, this would be a complex query.
    // Here we simulate it by sorting the in-memory users.
    const users = db.users.sort((a, b) => b.balance - a.balance).slice(0, 10);
    
    // Calculate win rate or profit for display
    const leaderboardData = users.map(user => {
        const userBets = db.bets.filter(b => b.userId === user.id);
        const wonBets = userBets.filter(b => b.status === 'WON');
        const winRate = userBets.length > 0 ? (wonBets.length / userBets.length) * 100 : 0;
        
        return {
            ...user,
            winRate: winRate.toFixed(1),
            totalBets: userBets.length
        };
    });

    return NextResponse.json(leaderboardData);
}
