import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { z } from 'zod';

export async function POST(request: NextRequest) {
    const sessionUserId = await getSessionUser();
    const body = await request.json();
    
    // Zod Validation
    const tradeSchema = z.object({
        marketId: z.string().min(1),
        type: z.enum(['YES', 'NO']),
        amount: z.coerce.number().positive().min(1),
        userAddress: z.string().optional() // For Web3 sync
    });

    const validation = tradeSchema.safeParse(body);
    if(!validation.success) {
         return NextResponse.json({ error: 'Invalid input: ' + validation.error.message }, { status: 400 });
    }

    const { marketId, type, amount, userAddress } = validation.data;
    const userId = sessionUserId || (userAddress ? userAddress.toLowerCase() : undefined);

    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized: No user or wallet address provided' }, { status: 401 });
    }

    // Ensure user exists in mock DB for the record, create if it's a new wallet
    let user = db.getUserById(userId);
    if (!user && userAddress) {
        user = db.createUser({
            username: `User ${userId.slice(0, 6)}`,
            email: `${userId}@web3.auth`,
            avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${userId}`
        });
        // Override the generated ID with the wallet address
        user.id = userId;
        db.save();
    }

    // In Decentralized mode, we don't strictly enforce balance in the mock DB for syncing,
    // but db.placeBet does. Let's temporarily boost balance if syncing an on-chain bet.
    if (userAddress && user && user.balance < amount) {
        user.balance += amount; // Simulation for sync
    }

    const bet = db.placeBet(userId, marketId, type, amount);

    if (!bet) {
        return NextResponse.json({ error: 'Failed to record bit in local DB' }, { status: 400 });
    }

    return NextResponse.json({ success: true, bet, market: db.getMarketById(marketId) });
}
