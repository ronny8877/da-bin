# API Key Authentication - Quick Start

## Overview

The data creation endpoint (`POST /data`) uses **API Key authentication** instead of session cookies. This makes it perfect for:

- 🤖 Web scrapers
- 📡 Webhooks
- ⚡ Automated data collection
- 🔄 External services
- 📊 IoT devices

## How It Works

Your **Project ID = API Key**

When you create an app/project, the returned ID acts as your API key. Simply include it in the `X-API-Key` header when posting data.

## Quick Setup

### 1. Create a Project (One Time Setup)

First, create an account and project through the web interface or API:

```bash
# Signup
curl -X POST http://localhost:8787/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Your Name",
    "email": "you@example.com",
    "password": "secure123"
  }' \
  -c cookies.txt

# Create a project
curl -X POST http://localhost:8787/apps \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "name": "My Data Collection Project",
    "description": "Collecting data from various sources"
  }'
```

**Response:**
```json
{
  "message": "App created successfully",
  "app": {
    "id": "550e8400-e29b-41d4-a716-446655440000",  ⭐ THIS IS YOUR API KEY!
    "name": "My Data Collection Project",
    "description": "Collecting data from various sources",
    "created_at": "2025-10-18T10:00:00.000Z"
  }
}
```

### 2. Use the API Key to Post Data

Now use that project ID as your API key:

```bash
curl -X POST http://localhost:8787/data \
  -H "Content-Type: application/json" \
  -H "X-API-Key: 550e8400-e29b-41d4-a716-446655440000" \
  -d '{
    "meta": {
      "source": "my-scraper",
      "timestamp": "2025-10-18T10:00:00Z"
    },
    "content": {
      "title": "Scraped Article",
      "body": "Content here..."
    }
  }'
```

## Language Examples

### JavaScript/Node.js

```javascript
const API_KEY = '550e8400-e29b-41d4-a716-446655440000';
const API_URL = 'https://your-worker.workers.dev';

async function postData(meta, content) {
  const response = await fetch(`${API_URL}/data`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': API_KEY
    },
    body: JSON.stringify({ meta, content })
  });
  
  return await response.json();
}

// Usage
await postData(
  { source: 'web-scraper', url: 'https://example.com' },
  { title: 'Article Title', body: 'Content...' }
);
```

### Python

```python
import requests

API_KEY = '550e8400-e29b-41d4-a716-446655440000'
API_URL = 'https://your-worker.workers.dev'

def post_data(meta, content):
    response = requests.post(
        f'{API_URL}/data',
        headers={
            'Content-Type': 'application/json',
            'X-API-Key': API_KEY
        },
        json={
            'meta': meta,
            'content': content
        }
    )
    return response.json()

# Usage
result = post_data(
    meta={'source': 'python-scraper', 'url': 'https://example.com'},
    content={'title': 'Article Title', 'body': 'Content...'}
)
print(result)
```

### Go

```go
package main

import (
    "bytes"
    "encoding/json"
    "net/http"
)

const (
    APIKey = "550e8400-e29b-41d4-a716-446655440000"
    APIURL = "https://your-worker.workers.dev"
)

type DataPayload struct {
    Meta    map[string]interface{} `json:"meta"`
    Content map[string]interface{} `json:"content"`
}

func postData(meta, content map[string]interface{}) error {
    payload := DataPayload{Meta: meta, Content: content}
    jsonData, _ := json.Marshal(payload)
    
    req, _ := http.NewRequest("POST", APIURL+"/data", bytes.NewBuffer(jsonData))
    req.Header.Set("Content-Type", "application/json")
    req.Header.Set("X-API-Key", APIKey)
    
    client := &http.Client{}
    resp, err := client.Do(req)
    defer resp.Body.Close()
    
    return err
}
```

### Ruby

```ruby
require 'net/http'
require 'json'

API_KEY = '550e8400-e29b-41d4-a716-446655440000'
API_URL = 'https://your-worker.workers.dev'

def post_data(meta, content)
  uri = URI("#{API_URL}/data")
  
  http = Net::HTTP.new(uri.host, uri.port)
  http.use_ssl = true
  
  request = Net::HTTP::Post.new(uri.path)
  request['Content-Type'] = 'application/json'
  request['X-API-Key'] = API_KEY
  request.body = { meta: meta, content: content }.to_json
  
  response = http.request(request)
  JSON.parse(response.body)
end

# Usage
result = post_data(
  { source: 'ruby-scraper', url: 'https://example.com' },
  { title: 'Article Title', body: 'Content...' }
)
puts result
```

## Data Structure

### Meta Field (Optional)
Store metadata about your data entry:

```json
{
  "meta": {
    "source": "web-scraper",
    "url": "https://example.com/article",
    "timestamp": "2025-10-18T10:00:00Z",
    "tags": ["tech", "news"],
    "category": "article",
    "priority": "high"
  }
}
```

### Content Field (Required)
Store the actual data:

```json
{
  "content": {
    "title": "Article Title",
    "body": "Full article content...",
    "author": "John Doe",
    "publishedAt": "2025-10-18",
    "images": ["url1.jpg", "url2.jpg"],
    "any_custom_field": "any value"
  }
}
```

Both fields accept **any valid JSON structure** - design them however you need!

## Best Practices

### 1. Keep Your API Key Secret
```bash
# Use environment variables
export DA_BIN_API_KEY="550e8400-e29b-41d4-a716-446655440000"

# In your code
API_KEY = process.env.DA_BIN_API_KEY  # Node.js
API_KEY = os.getenv('DA_BIN_API_KEY')  # Python
```

### 2. Error Handling
```javascript
async function postDataSafely(meta, content) {
  try {
    const response = await fetch(`${API_URL}/data`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': API_KEY
      },
      body: JSON.stringify({ meta, content })
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${await response.text()}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Failed to post data:', error);
    throw error;
  }
}
```

### 3. Rate Limiting
```javascript
async function postBatch(items) {
  for (const item of items) {
    await postData(item.meta, item.content);
    await sleep(100); // Wait 100ms between requests
  }
}

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
```

### 4. Retry Logic
```python
import time
from requests.adapters import HTTPAdapter
from requests.packages.urllib3.util.retry import Retry

session = requests.Session()
retry = Retry(
    total=3,
    backoff_factor=0.5,
    status_forcelist=[500, 502, 503, 504]
)
adapter = HTTPAdapter(max_retries=retry)
session.mount('https://', adapter)

response = session.post(url, headers=headers, json=data)
```

## Real-World Examples

### Web Scraper
```python
import requests
from bs4 import BeautifulSoup
from datetime import datetime

def scrape_and_store(url):
    # Scrape the page
    response = requests.get(url)
    soup = BeautifulSoup(response.content, 'html.parser')
    
    # Extract data
    title = soup.find('h1').text
    content = soup.find('article').text
    
    # Store in da-bin
    post_data(
        meta={
            'source': 'web-scraper',
            'url': url,
            'scraped_at': datetime.now().isoformat()
        },
        content={
            'title': title,
            'body': content,
            'html': str(soup)
        }
    )
```

### IoT Sensor Data
```javascript
// Arduino/ESP32 sending sensor data
async function sendSensorData() {
  const temperature = readTemperature();
  const humidity = readHumidity();
  
  await postData(
    {
      source: 'iot-sensor',
      device_id: 'sensor-001',
      location: 'Office',
      timestamp: new Date().toISOString()
    },
    {
      temperature,
      humidity,
      unit: 'celsius'
    }
  );
}

setInterval(sendSensorData, 60000); // Every minute
```

### Webhook Receiver
```javascript
app.post('/webhook', async (req, res) => {
  const webhookData = req.body;
  
  // Store webhook data
  await postData(
    {
      source: 'github-webhook',
      event: req.headers['x-github-event'],
      received_at: new Date().toISOString()
    },
    webhookData
  );
  
  res.sendStatus(200);
});
```

## Troubleshooting

### Invalid API Key
```json
{
  "error": "Invalid API key"
}
```
**Solution:** Make sure the project ID exists and is correct.

### Missing API Key
```json
{
  "error": "Missing API key - provide project ID in X-API-Key header"
}
```
**Solution:** Add the `X-API-Key` header to your request.

### Validation Failed
```json
{
  "error": "Validation failed",
  "details": [...]
}
```
**Solution:** Ensure `content` field is present and both fields are valid JSON objects.

## Need Help?

Check out the full API documentation in `API.md` or the examples in `/examples/api-key-usage.js`.
