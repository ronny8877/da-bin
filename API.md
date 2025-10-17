# da-bin API Documentation

A lightweight Hono.js API running on Cloudflare Workers with D1 database for managing apps and data with session-based authentication.

## Features

- 🔐 Session-based authentication with secure HTTP-only cookies
- 📱 App/Project management
- 📊 Data storage with JSON meta and content fields
- 🔍 Full-text search through JSON data
- 📄 Pagination support
- ⚡ Built for Cloudflare Workers with D1

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file with your Cloudflare credentials:
```env
CLOUDFLARE_ACCOUNT_ID=your_account_id
CLOUDFLARE_DATABASE_ID=your_database_id
CLOUDFLARE_D1_TOKEN=your_d1_token
```

3. Apply database migrations:
```bash
npm run apply-migrations
```

4. Run development server:
```bash
npm run dev
```

5. Deploy to Cloudflare Workers:
```bash
npm run deploy
```

## API Endpoints

### Authentication Routes

#### POST `/auth/signup`
Create a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepass123",
  "age": 25
}
```

**Response (201):**
```json
{
  "message": "User created successfully",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

Sets `session_id` cookie for authentication.

---

#### POST `/auth/login`
Login with existing credentials.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepass123"
}
```

**Response (200):**
```json
{
  "message": "Login successful",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

Sets `session_id` cookie for authentication.

---

#### POST `/auth/logout`
Logout and invalidate session.

**Response (200):**
```json
{
  "message": "Logged out successfully"
}
```

---

### App Routes (Protected)

All app routes require authentication via session cookie.

#### POST `/apps`
Create a new app/project.

**Request Body:**
```json
{
  "name": "My Awesome App",
  "description": "A description of my app"
}
```

**Response (201):**
```json
{
  "message": "App created successfully",
  "app": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "My Awesome App",
    "description": "A description of my app",
    "created_at": "2025-10-18T10:00:00.000Z"
  }
}
```

---

#### GET `/apps`
Get all apps for the authenticated user.

**Response (200):**
```json
{
  "apps": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "My Awesome App",
      "description": "A description of my app",
      "created_at": "2025-10-18T10:00:00.000Z"
    }
  ],
  "count": 1
}
```

---

#### GET `/apps/:id`
Get a specific app by ID.

**Response (200):**
```json
{
  "app": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "My Awesome App",
    "description": "A description of my app",
    "created_at": "2025-10-18T10:00:00.000Z"
  }
}
```

---

### Data Routes (Protected)

All data routes require authentication via session cookie.

#### POST `/data`
Create a new data entry.

**Request Body:**
```json
{
  "project_id": "550e8400-e29b-41d4-a716-446655440000",
  "meta": {
    "title": "Data Entry Title",
    "tags": ["tag1", "tag2"]
  },
  "content": {
    "body": "The actual content",
    "author": "John Doe"
  }
}
```

**Response (201):**
```json
{
  "message": "Data created successfully",
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440000",
    "project_id": "550e8400-e29b-41d4-a716-446655440000",
    "meta": {...},
    "content": {...},
    "created_at": "2025-10-18T10:00:00.000Z",
    "updated_at": "2025-10-18T10:00:00.000Z"
  }
}
```

---

#### GET `/data/app/:appId`
Get all data entries for an app with pagination.

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20, max: 100)

**Example:** `/data/app/550e8400-e29b-41d4-a716-446655440000?page=1&limit=20`

**Response (200):**
```json
{
  "data": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440000",
      "project_id": "550e8400-e29b-41d4-a716-446655440000",
      "meta": {...},
      "content": {...},
      "created_at": "2025-10-18T10:00:00.000Z",
      "updated_at": "2025-10-18T10:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 50,
    "totalPages": 3,
    "hasNext": true,
    "hasPrev": false
  }
}
```

---

#### GET `/data/:id`
Get a single data entry by ID.

**Response (200):**
```json
{
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440000",
    "project_id": "550e8400-e29b-41d4-a716-446655440000",
    "meta": {...},
    "content": {...},
    "created_at": "2025-10-18T10:00:00.000Z",
    "updated_at": "2025-10-18T10:00:00.000Z"
  }
}
```

---

#### GET `/data/search/:appId`
Search through meta and content JSON fields.

**Query Parameters:**
- `q` (required): Search query
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20, max: 100)

**Example:** `/data/search/550e8400-e29b-41d4-a716-446655440000?q=searchterm&page=1&limit=20`

**Response (200):**
```json
{
  "data": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440000",
      "project_id": "550e8400-e29b-41d4-a716-446655440000",
      "meta": {...},
      "content": {...},
      "created_at": "2025-10-18T10:00:00.000Z",
      "updated_at": "2025-10-18T10:00:00.000Z"
    }
  ],
  "search": {
    "query": "searchterm",
    "results": 5
  },
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 5,
    "totalPages": 1,
    "hasNext": false,
    "hasPrev": false
  }
}
```

---

## Error Responses

All endpoints may return these error responses:

### 400 Bad Request
```json
{
  "error": "Validation failed",
  "details": [...]
}
```

### 401 Unauthorized
```json
{
  "error": "Unauthorized - No session found"
}
```

### 403 Forbidden
```json
{
  "error": "Access denied"
}
```

### 404 Not Found
```json
{
  "error": "Not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error"
}
```

---

## Security Features

- **Password Hashing**: Passwords are hashed using SHA-256 before storage
- **HTTP-Only Cookies**: Session cookies are HTTP-only and secure
- **Session Expiry**: Sessions expire after 7 days
- **Project Ownership Verification**: All data operations verify project ownership
- **CORS**: Configurable CORS support

---

## Database Schema

### users_table
- `id` (int, PK, auto-increment)
- `name` (text)
- `email` (text, unique)
- `password` (text, hashed)
- `age` (int)

### sessions_table
- `id` (text, PK, UUID)
- `user_id` (int, FK → users_table)
- `created_at` (timestamp)
- `expires_at` (timestamp)

### projects_table
- `id` (text, PK, UUID)
- `user_id` (int, FK → users_table)
- `name` (text)
- `description` (text)
- `created_at` (timestamp)

### data_table
- `id` (text, PK, UUID)
- `project_id` (text, FK → projects_table)
- `meta` (json)
- `content` (json)
- `created_at` (timestamp)
- `updated_at` (timestamp)

---

## Development

### Local Development
```bash
npm run dev
```

### Type Generation
```bash
npm run cf-typegen
```

### Format Code
```bash
npm run tidy
```

### Deploy
```bash
npm run deploy
```

---

## Tech Stack

- **Runtime**: Cloudflare Workers
- **Framework**: Hono.js
- **Database**: Cloudflare D1 (SQLite)
- **ORM**: Drizzle ORM
- **Validation**: Zod
- **Language**: TypeScript

---

## License

MIT
