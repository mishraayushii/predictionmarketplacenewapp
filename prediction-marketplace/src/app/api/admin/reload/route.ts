import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST() {
    try {
        db.load();
        return NextResponse.json({ success: true, message: 'Database reloaded from file' });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to reload database' }, { status: 500 });
    }
}
