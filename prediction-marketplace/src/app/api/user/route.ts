import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
  const cookieStore = await cookies();
  let userId = cookieStore.get('auth-token')?.value;
  
  // Fallback to address from query params for Web3 users
  const { searchParams } = new URL(request.url);
  const address = searchParams.get('address');
  
  if (!userId && address) {
      userId = address.toLowerCase();
  }
  
  if (!userId) {
      return NextResponse.json({ user: null });
  }
  
  const user = db.getUserById(userId);

  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  // Calculate generic portfolio stats dynamically
  const userBets = db.bets.filter(b => b.userId === userId);
  const activeBets = userBets.filter(b => b.status === 'ACTIVE');
  const userTransactions = db.transactions.filter(t => t.userId === userId)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  
  // Construct a portfolio view
  const portfolio = {
    user,
    activeBets,
    history: userBets,
    transactions: userTransactions
  };

  return NextResponse.json(portfolio);
}
