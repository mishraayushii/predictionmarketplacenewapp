import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { setSession } from '@/lib/auth';

export async function POST(request: NextRequest) {
    const body = await request.json();
    const { email, password } = body;

    // SIMULATION: Password check ignored, just check email existence
    const user = db.getUserByEmail(email);

    if (!user) {
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    await setSession(user.id);

    return NextResponse.json({ success: true, user });
}
