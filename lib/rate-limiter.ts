// lib/rate-limiter.ts

interface RateRecord {
  count: number;
  resetTime: number;
}

// In-memory store (Singleton)
const memoryStore = new Map<string, RateRecord>();

const LIMIT = 5;
const WINDOW_MS = 60 * 1000; // 1 minute

/**
 * Atomic-style rate limiter logic.
 * Updates the Map synchronously to prevent race conditions during parallel calls.
 */
export async function rateLimit(userId: string) {
  const now = Date.now();
  const currentRecord = memoryStore.get(userId);

  // Case 1: New user or the 1-minute window has passed
  if (!currentRecord || now > currentRecord.resetTime) {
    const newRecord = { count: 1, resetTime: now + WINDOW_MS };
    memoryStore.set(userId, newRecord);
    return { 
      allowed: true, 
      remaining: LIMIT - 1, 
      resetTime: newRecord.resetTime 
    };
  }

  // Case 2: User is within the window but has hit the limit
  if (currentRecord.count >= LIMIT) {
    return { 
      allowed: false, 
      remaining: 0, 
      resetTime: currentRecord.resetTime 
    };
  }

  // Case 3: Within window and has quota remaining
  currentRecord.count += 1;
  memoryStore.set(userId, currentRecord);

  return { 
    allowed: true, 
    remaining: LIMIT - currentRecord.count, 
    resetTime: currentRecord.resetTime 
  };
}

/**
 * Returns all user stats in a clean, readable format.
 */
export function getStats() {
  const now = Date.now();
  const results: Record<string, any> = {};

  memoryStore.forEach((record, userId) => {
    const isExpired = now > record.resetTime;
    results[userId] = {
      count: isExpired ? 0 : record.count,
      seconds_until_reset: isExpired ? 0 : Math.ceil((record.resetTime - now) / 1000),
      is_limited: !isExpired && record.count >= LIMIT
    };
  });

  return results;
}