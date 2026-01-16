import { NextResponse } from 'next/server';
import { clearSession } from '@/lib/auth';

export async function GET() { // Using GET for simple link access or POST
    await clearSession();
    return NextResponse.json({ success: true });
}
