# 🎉 API Changes Summary

## What Changed?

The `POST /data` route is now **PUBLIC** and uses **API Key authentication** instead of session cookies!

## Why This Change?

This makes it **perfect for**:
- 🤖 **Web scrapers** - No need to manage sessions
- 📡 **Webhooks** - Simple header-based auth
- ⚡ **Automation scripts** - Easy integration
- 🔄 **External services** - Stateless authentication
- 📊 **IoT devices** - Lightweight authentication

## How It Works

### Before (Session-Based)
```bash
# Had to login first and manage cookies
curl -X POST /auth/login -c cookies.txt ...
curl -X POST /data -b cookies.txt ...
```

### Now (API Key)
```bash
# Just use project ID as API key!
curl -X POST /data \
  -H "X-API-Key: your-project-id" \
  -d '{"content": {...}}'
```

## Authentication Summary

| Route | Method | Auth Type | Purpose |
|-------|--------|-----------|---------|
| `/auth/*` | POST | None (Public) | Signup/Login/Logout |
| `/apps` | POST | Session Cookie | Create new app |
| `/apps` | GET | Session Cookie | List user's apps |
| `/apps/:id` | GET | Session Cookie | Get specific app |
| **`/data`** | **POST** | **API Key (X-API-Key header)** | **Create data entry** |
| `/data/app/:appId` | GET | Session Cookie | Get app's data with pagination |
| `/data/:id` | GET | Session Cookie | Get single data entry |
| `/data/search/:appId` | GET | Session Cookie | Search data |

## Getting Your API Key

1. **Create an account and login**
2. **Create a project/app** via `/apps`
3. **The project ID is your API key!**

```bash
# Step 1: Create project (requires login)
curl -X POST http://localhost:8787/apps \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"name":"My Scraper","description":"Data collection"}'

# Response:
{
  "app": {
    "id": "550e8400-e29b-41d4-a716-446655440000",  ⭐ YOUR API KEY
    ...
  }
}

# Step 2: Use it to post data (no login needed!)
curl -X POST http://localhost:8787/data \
  -H "Content-Type: application/json" \
  -H "X-API-Key: 550e8400-e29b-41d4-a716-446655440000" \
  -d '{
    "meta": {"source": "scraper"},
    "content": {"title": "Data"}
  }'
```

## Code Changes Made

### 1. New Middleware
**File:** `src/middleware/apiKey.ts`
- Validates project ID from `X-API-Key` header
- Verifies project exists in database
- Sets `projectId` in context

### 2. Updated Data Routes
**File:** `src/routes/data.ts`
- `POST /data` now uses `apiKeyMiddleware`
- No longer requires `project_id` in body (comes from API key)
- `meta` field is now optional
- GET routes still require session authentication

### 3. Updated Main Router
**File:** `src/index.ts`
- Removed auth middleware from all `/data/*` routes
- Mounted data routes without global auth
- Applied auth middleware only to specific GET routes

### 4. Schema Updates
**File:** `src/db/schema.ts`
- All IDs are now text/UUID (was mixed before)
- Users, sessions, projects, and data all use consistent UUID IDs

## Request Format Change

### Old Format (with project_id)
```json
{
  "project_id": "550e8400-e29b-41d4-a716-446655440000",
  "meta": {...},
  "content": {...}
}
```

### New Format (project_id in header)
```json
{
  "meta": {...},      // Optional
  "content": {...}    // Required
}
```

**Header:**
```
X-API-Key: 550e8400-e29b-41d4-a716-446655440000
```

## Documentation

- **`API.md`** - Full API documentation (updated)
- **`API_KEY_GUIDE.md`** - Comprehensive guide for API key usage
- **`examples/api-key-usage.js`** - Code examples for scrapers

## Security Notes

- ✅ API keys are project-specific
- ✅ Only the project owner can view/search data (requires session)
- ✅ Public POST allows easy data ingestion
- ✅ GET operations still protected by session authentication
- ⚠️ Keep your API keys (project IDs) secret!
- ⚠️ Use environment variables, don't commit to git

## Testing

```bash
# 1. Start dev server
npm run dev

# 2. Create account and project (one-time setup)
curl -X POST http://localhost:8787/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"test123"}' \
  -c cookies.txt

curl -X POST http://localhost:8787/apps \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"name":"Test Project","description":"Testing API key"}'

# 3. Copy the app ID from response and test data creation
curl -X POST http://localhost:8787/data \
  -H "Content-Type: application/json" \
  -H "X-API-Key: <YOUR-APP-ID>" \
  -d '{"meta":{"test":true},"content":{"message":"Hello World"}}'

# 4. View data (requires session)
curl http://localhost:8787/data/app/<YOUR-APP-ID> -b cookies.txt
```

## Benefits

✅ **Simpler Integration** - No session management for data posting
✅ **Scraper-Friendly** - Stateless, works with any HTTP client
✅ **Secure** - Only data creation is public, viewing requires auth
✅ **Flexible** - Different auth for different use cases
✅ **Multi-Project** - Each project has its own API key

## Breaking Changes

⚠️ **If you were using the old format:**

**Old:**
```javascript
POST /data
Headers: Cookie: session_id=...
Body: { project_id: "...", meta: {...}, content: {...} }
```

**New:**
```javascript
POST /data
Headers: X-API-Key: <project-id>
Body: { meta: {...}, content: {...} }
```

## Next Steps

1. ✅ All changes implemented
2. ✅ No TypeScript errors
3. ✅ Documentation updated
4. ✅ Examples created
5. Ready to deploy! 🚀

## Questions?

Check out:
- `API_KEY_GUIDE.md` - Detailed guide
- `API.md` - Full API reference
- `examples/api-key-usage.js` - Code examples
