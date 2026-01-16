import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { setSession } from '@/lib/auth';

export async function POST(request: NextRequest) {
    const body = await request.json();
    const { username, email, phoneNumber, password, otp } = body;

    const identifier = phoneNumber || email;

    if (!otp) {
        return NextResponse.json({ error: 'OTP is required' }, { status: 400 });
    }

    if (!db.verifyOtp(identifier, otp)) {
        return NextResponse.json({ error: 'Invalid or expired OTP' }, { status: 400 });
    }

    if (email && db.getUserByEmail(email)) {
        return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
    }

    const newUser = db.createUser({
        username,
        email: email || `${phoneNumber}@placeholder.com`, // Fallback for phone-only users if needed, or allow empty email in types? Types verify email is required.
        phoneNumber,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`
    });

    await setSession(newUser.id);

    return NextResponse.json({ success: true, user: newUser });
}
