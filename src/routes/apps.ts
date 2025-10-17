import { Hono } from 'hono';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { getDb } from '../db';
import { projectsTable } from '../db/schema';

type Bindings = {
  DB: D1Database;
};

type Variables = {
  userId: string;
};

const apps = new Hono<{ Bindings: Bindings; Variables: Variables }>();

// Validation schema
const createAppSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().max(1000),
});

// Create a new app
apps.post('/', async (c) => {
  try {
    console.log('Creating a new app');
    const userId = c.get('userId');
    const body = await c.req.json();
    const validated = createAppSchema.parse(body);
    
    const db = getDb(c.env.DB);
    
    const [newApp] = await db.insert(projectsTable).values({
      user_id: userId,
      name: validated.name,
      description: validated.description,
    }).returning({
      id: projectsTable.id,
      name: projectsTable.name,
      description: projectsTable.description,
      created_at: projectsTable.created_at,
    });
    
    return c.json({
      message: 'App created successfully',
      app: newApp,
    }, 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Validation failed', details: error.issues }, 400);
    }
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get all apps for the authenticated user
apps.get('/', async (c) => {
  try {
    const userId = c.get('userId');
    const db = getDb(c.env.DB);
    
    const userApps = await db.query.projectsTable.findMany({
      where: eq(projectsTable.user_id, userId),
      columns: {
        id: true,
        name: true,
        description: true,
        created_at: true,
      },
    });
    
    return c.json({
      apps: userApps,
      count: userApps.length,
    });
  } catch (error) {
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get a specific app by ID
apps.get('/:id', async (c) => {
  try {
    const userId = c.get('userId');
    const appId = c.req.param('id');
    const db = getDb(c.env.DB);
    
    const app = await db.query.projectsTable.findFirst({
      where: (projects, { eq, and }) => 
        and(
          eq(projects.id, appId),
          eq(projects.user_id, userId)
        ),
      columns: {
        id: true,
        name: true,
        description: true,
        created_at: true,
      },
    });
    
    if (!app) {
      return c.json({ error: 'App not found' }, 404);
    }
    
    return c.json({ app });
  } catch (error) {
    return c.json({ error: 'Internal server error' }, 500);
  }
});

export default apps;
