
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
    const body = await request.json();
    const { identifier } = body; // identifier can be email or phone

    if (!identifier) {
        return NextResponse.json({ error: 'Email or Phone is required' }, { status: 400 });
    }

    // Generate 6 digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Store in DB
    db.saveOtp(identifier, otp);

    // In a real app, send via Email/SMS provider (Twilio, SendGrid, etc.)
    // For this demo, we'll log it and return it in the response for testing ease
    console.log(`[OTP] Generated for ${identifier}: ${otp}`);

    return NextResponse.json({ success: true, message: 'OTP sent', debugCode: otp });
}
