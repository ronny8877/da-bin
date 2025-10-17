import { Context, Next } from 'hono';
import { eq } from 'drizzle-orm';
import { getDb } from '../db';
import { projectsTable } from '../db/schema';

type Bindings = {
  DB: D1Database;
};

type Variables = {
  projectId: string;
};

// Middleware to verify project ID from header as API key
export async function apiKeyMiddleware(
  c: Context<{ Bindings: Bindings; Variables: Variables }>,
  next: Next
) {
  const apiKey = c.req.header('x-api-key') || c.req.header('X-API-Key');
  
  if (!apiKey) {
    return c.json({ error: 'Missing API key - provide project ID in X-API-Key header' }, 401);
  }
  
  const db = getDb(c.env.DB);
  
  // Verify project exists
  const project = await db.query.projectsTable.findFirst({
    where: eq(projectsTable.id, apiKey),
  });
  
  if (!project) {
    return c.json({ error: 'Invalid API key' }, 401);
  }
  
  // Set projectId in context
  c.set('projectId', project.id);
  
  await next();
}
