
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { cookies } from 'next/headers';

export async function PATCH(request: NextRequest) {
    const cookieStore = await cookies();
    const userId = cookieStore.get('auth-token')?.value;

    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await request.json();
        const { username, avatar } = body;

        const user = db.getUserById(userId);
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Update fields
        if(username) user.username = username;
        if(avatar) user.avatar = avatar;

        return NextResponse.json({ success: true, user });
    } catch (e) {
        return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }
}
