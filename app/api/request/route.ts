import { NextResponse } from 'next/server';
import { rateLimit } from '@/lib/rate-limiter';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { user_id, payload } = body;

    if (!user_id) {
      return NextResponse.json({ error: 'user_id is required' }, { status: 400 });
    }

    const { allowed, remaining, resetTime } = await rateLimit(user_id);

    if (!allowed) {
      const waitTime = Math.ceil((resetTime - Date.now()) / 1000);
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { 
          status: 429, 
          headers: { 
            'Retry-After': waitTime.toString(),
            'X-RateLimit-Limit': '5'
          } 
        }
      );
    }

    return NextResponse.json({
      success: true,
      user_id,
      remaining_requests: remaining,
      payload
    });

  } catch (err) {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }
}