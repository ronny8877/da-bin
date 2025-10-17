import { Context, Next } from 'hono';
import { getCookie } from 'hono/cookie';
import { eq } from 'drizzle-orm';
import { getDb } from '../db';
import { sessionsTable } from '../db/schema';
import { isSessionExpired } from '../lib/auth';

type Bindings = {
  DB: D1Database;
};

export async function authMiddleware(
  c: Context<{ Bindings: Bindings; Variables: { userId: string } }>,
  next: Next
) {
  const sessionId = getCookie(c, 'session_id');
  
  if (!sessionId) {
    return c.json({ error: 'Unauthorized - No session found' }, 401);
  }
  
  const db = getDb(c.env.DB);
  
  // Find session
  const session = await db.query.sessionsTable.findFirst({
    where: eq(sessionsTable.id, sessionId),
  });
  
  if (!session) {
    return c.json({ error: 'Unauthorized - Invalid session' }, 401);
  }
  
  // Check if session is expired
  if (isSessionExpired(session.expires_at)) {
    // Delete expired session
    await db.delete(sessionsTable).where(eq(sessionsTable.id, sessionId));
    return c.json({ error: 'Unauthorized - Session expired' }, 401);
  }
  
  // Set userId in context
  c.set('userId', session.user_id);
  
  await next();
}
