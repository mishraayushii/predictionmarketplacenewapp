import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';

export async function POST(request: NextRequest) {
    const userId = await getSessionUser();
    const user = userId ? db.getUserById(userId) : null;

    if (!user || user.role !== 'ADMIN') {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    // Validate body...
    const market = db.createMarket(body);

    return NextResponse.json({ success: true, market });
}
