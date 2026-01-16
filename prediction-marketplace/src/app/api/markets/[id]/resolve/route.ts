import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

interface Context {
  params: Promise<{ id: string }>;
}

export async function PUT(
    request: NextRequest, 
    context: Context
) {
    // For this demo, we assume the frontend has verified the on-chain ownership
    // and is calling this to sync the local mock database.

    const { id } = await context.params;
    const body = await request.json();
    const { outcome } = body; // true = YES, false = NO

    db.updateMarketStatus(id, 'RESOLVED', outcome);

    const market = db.getMarketById(id);
    return NextResponse.json({ success: true, market });
}
