import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

interface Context {
  params: Promise<{ id: string }>;
}

export async function GET(
  request: NextRequest,
  context: Context
) {
  const { id } = await context.params;
  const market = db.getMarketById(id);

  if (!market) {
    return NextResponse.json({ error: 'Market not found' }, { status: 404 });
  }

  return NextResponse.json(market);
}
