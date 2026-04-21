import { NextResponse } from 'next/server';
import { getStats } from '@/lib/rate-limiter';

export const dynamic = 'force-dynamic';

export async function GET() {
  const allStats = getStats();
  return NextResponse.json({ 
    success: true,
    stats: allStats 
  });
}