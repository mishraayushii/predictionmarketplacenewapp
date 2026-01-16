import { cookies } from 'next/headers';

export const AUTH_COOKIE_NAME = 'auth-token';

export async function setSession(userId: string) {
    const cookieStore = await cookies();
    cookieStore.set(AUTH_COOKIE_NAME, userId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 60 * 60 * 24 * 7 // 1 week
    });
}

export async function clearSession() {
    const cookieStore = await cookies();
    cookieStore.delete(AUTH_COOKIE_NAME);
}

export async function getSessionUser() {
    const cookieStore = await cookies();
    const userId = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    return userId;
}
