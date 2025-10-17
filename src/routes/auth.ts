import { Hono } from 'hono';
import { setCookie, getCookie } from 'hono/cookie';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { getDb } from '../db';
import { usersTable, sessionsTable } from '../db/schema';
import { hashPassword, verifyPassword, getSessionExpiry } from '../lib/auth';

type Bindings = {
  DB: D1Database;
};

const auth = new Hono<{ Bindings: Bindings }>();

// Validation schemas
const signupSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

// Signup route
auth.post('/signup', async (c) => {
  try {
    const body = await c.req.json();
    const validated = signupSchema.parse(body);
    
    const db = getDb(c.env.DB);
    
    // Check if user already exists
    const existingUser = await db.query.usersTable.findFirst({
      where: eq(usersTable.email, validated.email),
    });
    
    if (existingUser) {
      return c.json({ error: 'User with this email already exists' }, 400);
    }
    
    // Hash password and create user
    const passwordHash = await hashPassword(validated.password);
    
    const [newUser] = await db
      .insert(usersTable)
      .values({
        name: validated.name,
        email: validated.email,
        password: passwordHash,
      })
      .returning({
        id: usersTable.id,
        name: usersTable.name,
        email: usersTable.email,
      });
    
    // Create session
    const [session] = await db.insert(sessionsTable).values({
      user_id: newUser.id,
      expires_at: getSessionExpiry(),
    }).returning({ id: sessionsTable.id });
    
    // Set cookie
    setCookie(c, 'session_id', session.id, {
      httpOnly: true,
      secure: true,
      sameSite: 'Strict',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });
    
    return c.json({
      message: 'User created successfully',
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
      },
    }, 201);
  } catch (error) {
    console.log(error)
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Validation failed', details: error.issues }, 400);
    }
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Login route
auth.post('/login', async (c) => {
  try {
    const body = await c.req.json();
    const validated = loginSchema.parse(body);
    
    const db = getDb(c.env.DB);
    
    // Find user
    const user = await db.query.usersTable.findFirst({
      where: eq(usersTable.email, validated.email),
    });
    
    if (!user) {
      return c.json({ error: 'Invalid email or password' }, 401);
    }
    
    // Verify password
    const isValid = await verifyPassword(validated.password, user.password);
    
    if (!isValid) {
      return c.json({ error: 'Invalid email or password' }, 401);
    }
    
    // Create session
    const [session] = await db.insert(sessionsTable).values({
      user_id: user.id,
      expires_at: getSessionExpiry(),
    }).returning({ id: sessionsTable.id });
    
    // Set cookie
    setCookie(c, 'session_id', session.id, {
      httpOnly: true,
      secure: true,
      sameSite: 'Strict',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });
    
    return c.json({
      message: 'Login successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.log(error)
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Validation failed', details: error.issues }, 400);
    }
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Logout route
auth.post('/logout', async (c) => {
  const sessionId = getCookie(c, 'session_id');
  
  if (sessionId) {
    const db = getDb(c.env.DB);
    await db.delete(sessionsTable).where(eq(sessionsTable.id, sessionId));
  }
  
  setCookie(c, 'session_id', '', {
    maxAge: 0,
    path: '/',
  });
  
  return c.json({ message: 'Logged out successfully' });
});

export default auth;
