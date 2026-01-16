import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function POST(request: NextRequest) {
    const userId = await getSessionUser();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { amount } = body;

    // Simulation: Just add money. Real app would verify payment.
    db.updateUserBalance(userId, Number(amount), 'DEPOSIT', 'Wallet Top Up');

    const user = db.getUserById(userId);
    return NextResponse.json({ success: true, balance: user?.balance });
}
