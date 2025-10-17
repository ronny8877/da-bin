// Example: Using API Key to Post Data (for scrapers/external services)

const API_URL = 'http://localhost:8787'; // or your deployed worker URL

// Your project ID acts as the API key
const PROJECT_API_KEY = '550e8400-e29b-41d4-a716-446655440000'; // Get this from creating an app

/**
 * Post data to your project using API key
 * This is perfect for scrapers, webhooks, and external services
 */
async function postData() {
  const response = await fetch(`${API_URL}/data`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': PROJECT_API_KEY, // Project ID as API key
    },
    body: JSON.stringify({
      meta: {
        source: 'web-scraper',
        url: 'https://example.com/page',
        timestamp: new Date().toISOString(),
        tags: ['scraping', 'automated']
      },
      content: {
        title: 'Scraped Article Title',
        body: 'The full content of the scraped article...',
        author: 'John Doe',
        publishedAt: '2025-10-18',
        data: {
          views: 1234,
          likes: 56
        }
      }
    })
  });
  
  const data = await response.json();
  console.log('Data posted:', data);
  return data;
}

/**
 * Example: Python scraper posting data
 */
const pythonExample = `
import requests
import json
from datetime import datetime

API_URL = "http://localhost:8787"
PROJECT_API_KEY = "550e8400-e29b-41d4-a716-446655440000"

def post_scraped_data(meta, content):
    response = requests.post(
        f"{API_URL}/data",
        headers={
            "Content-Type": "application/json",
            "X-API-Key": PROJECT_API_KEY
        },
        json={
            "meta": meta,
            "content": content
        }
    )
    return response.json()

# Usage
result = post_scraped_data(
    meta={
        "source": "python-scraper",
        "url": "https://example.com",
        "timestamp": datetime.now().isoformat()
    },
    content={
        "title": "Article Title",
        "body": "Article content..."
    }
)
print(result)
`;

/**
 * Example: Node.js/JavaScript scraper
 */
async function nodeScraper() {
  const scrapedData = {
    meta: {
      source: 'puppeteer-scraper',
      url: 'https://example.com',
      scrapedAt: new Date().toISOString(),
      userAgent: 'Mozilla/5.0...'
    },
    content: {
      html: '<html>...</html>',
      text: 'Extracted text content',
      images: ['url1.jpg', 'url2.jpg'],
      links: ['https://link1.com', 'https://link2.com']
    }
  };
  
  try {
    const response = await fetch(`${API_URL}/data`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': PROJECT_API_KEY
      },
      body: JSON.stringify(scrapedData)
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    console.log('✅ Data saved:', result.data.id);
    return result;
  } catch (error) {
    console.error('❌ Error posting data:', error);
    throw error;
  }
}

/**
 * Example: curl command
 */
const curlExample = `
curl -X POST http://localhost:8787/data \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: 550e8400-e29b-41d4-a716-446655440000" \\
  -d '{
    "meta": {
      "source": "manual-entry",
      "timestamp": "2025-10-18T10:00:00Z"
    },
    "content": {
      "title": "Test Entry",
      "body": "This is a test entry"
    }
  }'
`;

/**
 * Batch posting example (multiple items)
 */
async function batchPostData(items) {
  const results = [];
  
  for (const item of items) {
    try {
      const response = await fetch(`${API_URL}/data`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': PROJECT_API_KEY
        },
        body: JSON.stringify(item)
      });
      
      const result = await response.json();
      results.push({ success: true, data: result });
      
      // Rate limiting: wait 100ms between requests
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (error) {
      results.push({ success: false, error: error.message });
    }
  }
  
  return results;
}

// Example usage
const itemsToPost = [
  {
    meta: { source: 'batch-1' },
    content: { title: 'Item 1', body: 'Content 1' }
  },
  {
    meta: { source: 'batch-2' },
    content: { title: 'Item 2', body: 'Content 2' }
  },
  {
    meta: { source: 'batch-3' },
    content: { title: 'Item 3', body: 'Content 3' }
  }
];

// Run batch post
// batchPostData(itemsToPost).then(results => {
//   const successful = results.filter(r => r.success).length;
//   console.log(`Posted ${successful}/${results.length} items successfully`);
// });

export {
  postData,
  nodeScraper,
  batchPostData,
  pythonExample,
  curlExample
};
