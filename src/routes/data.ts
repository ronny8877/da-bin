import { Hono } from 'hono';
import { z } from 'zod';
import { eq, and, sql, like, or } from 'drizzle-orm';
import { getDb } from '../db';
import { dataTable, projectsTable } from '../db/schema';
import { apiKeyMiddleware } from '../middleware/apiKey';

type Bindings = {
  DB: D1Database;
};

type Variables = {
  userId?: string;
  projectId?: string;
};

const data = new Hono<{ Bindings: Bindings; Variables: Variables }>();

// Validation schemas (no project_id needed - comes from API key)
const createDataSchema = z.object({
  meta: z.record(z.string(), z.any()).optional(),
  content: z.record(z.string(), z.any()),
});

// Helper to verify project ownership
async function verifyProjectOwnership(
  db: ReturnType<typeof getDb>,
  projectId: string,
  userId: string
): Promise<boolean> {
  const project = await db.query.projectsTable.findFirst({
    where: and(
      eq(projectsTable.id, projectId),
      eq(projectsTable.user_id, userId)
    ),
  });
  return !!project;
}

// Create data entry (uses API key authentication)
data.post('/', apiKeyMiddleware, async (c) => {
  try {
    const projectId = c.get('projectId');
    const body = await c.req.json();
    const validated = createDataSchema.parse(body);
    
    const db = getDb(c.env.DB);
    const now = new Date().toISOString();
    
    const [newData] = await db.insert(dataTable).values({
      project_id: projectId!,
      meta: validated.meta || {},
      content: validated.content,
      updated_at: now,
    }).returning({
      id: dataTable.id,
      project_id: dataTable.project_id,
      meta: dataTable.meta,
      content: dataTable.content,
      created_at: dataTable.created_at,
      updated_at: dataTable.updated_at,
    });
    
    return c.json({
      message: 'Data created successfully',
      data: newData,
    }, 201);
  } catch (error) {
    console.log(error)
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Validation failed', details: error.issues }, 400);
    }
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get data by app ID with pagination
data.get('/app/:appId', async (c) => {
  try {
    const userId = c.get('userId');
    if (!userId) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const appId = c.req.param('appId');
    const page = parseInt(c.req.query('page') || '1', 10);
    const limit = parseInt(c.req.query('limit') || '20', 10);
    
    // Validate pagination params
    if (page < 1 || limit < 1 || limit > 100) {
      return c.json({ error: 'Invalid pagination parameters' }, 400);
    }
    
    const db = getDb(c.env.DB);
    
    // Verify project ownership
    const ownsProject = await verifyProjectOwnership(db, appId, userId);
    if (!ownsProject) {
      return c.json({ error: 'Project not found or access denied' }, 403);
    }
    
    const offset = (page - 1) * limit;
    
    // Get data entries
    const entries = await db.query.dataTable.findMany({
      where: eq(dataTable.project_id, appId),
      limit,
      offset,
      orderBy: (data, { desc }) => [desc(data.created_at)],
    });
    
    // Get total count for pagination info
    const countResult = await db.select({ count: sql<number>`count(*)` })
      .from(dataTable)
      .where(eq(dataTable.project_id, appId));
    
    const total = countResult[0]?.count || 0;
    const totalPages = Math.ceil(total / limit);
    
    return c.json({
      data: entries,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get single data entry by ID
data.get('/:id', async (c) => {
  try {
    const userId = c.get('userId');
    if (!userId) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const dataId = c.req.param('id');
    const db = getDb(c.env.DB);
    
    // Get data entry with project info
    const entry = await db.query.dataTable.findFirst({
      where: eq(dataTable.id, dataId),
      with: {
        project_id: true,
      },
    });
    
    if (!entry) {
      return c.json({ error: 'Data entry not found' }, 404);
    }
    
    // Verify project ownership
    const ownsProject = await verifyProjectOwnership(db, entry.project_id, userId);
    if (!ownsProject) {
      return c.json({ error: 'Access denied' }, 403);
    }
    
    return c.json({ data: entry });
  } catch (error) {
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Search through meta and content
data.get('/search/:appId', async (c) => {
  try {
    const userId = c.get('userId');
    if (!userId) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const appId = c.req.param('appId');
    const query = c.req.query('q');
    const page = parseInt(c.req.query('page') || '1', 10);
    const limit = parseInt(c.req.query('limit') || '20', 10);
    
    if (!query) {
      return c.json({ error: 'Search query is required' }, 400);
    }
    
    // Validate pagination params
    if (page < 1 || limit < 1 || limit > 100) {
      return c.json({ error: 'Invalid pagination parameters' }, 400);
    }
    
    const db = getDb(c.env.DB);
    
    // Verify project ownership
    const ownsProject = await verifyProjectOwnership(db, appId, userId);
    if (!ownsProject) {
      return c.json({ error: 'Project not found or access denied' }, 403);
    }
    
    const offset = (page - 1) * limit;
    const searchPattern = `%${query}%`;
    
    // Search in JSON fields (SQLite JSON support)
    // Note: This converts JSON to text for searching
    const entries = await db.select()
      .from(dataTable)
      .where(
        and(
          eq(dataTable.project_id, appId),
          or(
            sql`json_extract(${dataTable.meta}, '$') LIKE ${searchPattern}`,
            sql`json_extract(${dataTable.content}, '$') LIKE ${searchPattern}`
          )
        )
      )
      .limit(limit)
      .offset(offset)
      .orderBy(sql`${dataTable.created_at} DESC`);
    
    // Get count for pagination
    const countResult = await db.select({ count: sql<number>`count(*)` })
      .from(dataTable)
      .where(
        and(
          eq(dataTable.project_id, appId),
          or(
            sql`json_extract(${dataTable.meta}, '$') LIKE ${searchPattern}`,
            sql`json_extract(${dataTable.content}, '$') LIKE ${searchPattern}`
          )
        )
      );
    
    const total = countResult[0]?.count || 0;
    const totalPages = Math.ceil(total / limit);
    
    return c.json({
      data: entries,
      search: {
        query,
        results: entries.length,
      },
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    return c.json({ error: 'Internal server error' }, 500);
  }
});

export default data;
