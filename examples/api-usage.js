// Example API Usage with fetch

const API_URL = 'http://localhost:8787'; // or your deployed worker URL

// 1. Signup a new user
async function signup() {
  const response = await fetch(`${API_URL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include', // Important for cookies
    body: JSON.stringify({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'securepass123',
      age: 25
    })
  });
  const data = await response.json();
  console.log('Signup:', data);
  return data;
}

// 2. Login
async function login() {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include', // Important for cookies
    body: JSON.stringify({
      email: 'john@example.com',
      password: 'securepass123'
    })
  });
  const data = await response.json();
  console.log('Login:', data);
  return data;
}

// 3. Create an app (requires authentication)
async function createApp() {
  const response = await fetch(`${API_URL}/apps`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include', // Important for cookies
    body: JSON.stringify({
      name: 'My First App',
      description: 'A test application'
    })
  });
  const data = await response.json();
  console.log('Create App:', data);
  return data;
}

// 4. Get all apps
async function getApps() {
  const response = await fetch(`${API_URL}/apps`, {
    method: 'GET',
    credentials: 'include'
  });
  const data = await response.json();
  console.log('Get Apps:', data);
  return data;
}

// 5. Create data entry
async function createData(projectId) {
  const response = await fetch(`${API_URL}/data`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      project_id: projectId,
      meta: {
        title: 'Sample Entry',
        tags: ['test', 'sample'],
        category: 'demo'
      },
      content: {
        body: 'This is the content of the entry',
        author: 'John Doe',
        data: {
          nested: 'values work too'
        }
      }
    })
  });
  const data = await response.json();
  console.log('Create Data:', data);
  return data;
}

// 6. Get data by app ID with pagination
async function getDataByApp(appId, page = 1, limit = 20) {
  const response = await fetch(
    `${API_URL}/data/app/${appId}?page=${page}&limit=${limit}`,
    {
      method: 'GET',
      credentials: 'include'
    }
  );
  const data = await response.json();
  console.log('Get Data by App:', data);
  return data;
}

// 7. Get single data entry
async function getDataById(dataId) {
  const response = await fetch(`${API_URL}/data/${dataId}`, {
    method: 'GET',
    credentials: 'include'
  });
  const data = await response.json();
  console.log('Get Data by ID:', data);
  return data;
}

// 8. Search data
async function searchData(appId, query, page = 1) {
  const response = await fetch(
    `${API_URL}/data/search/${appId}?q=${encodeURIComponent(query)}&page=${page}`,
    {
      method: 'GET',
      credentials: 'include'
    }
  );
  const data = await response.json();
  console.log('Search Data:', data);
  return data;
}

// 9. Logout
async function logout() {
  const response = await fetch(`${API_URL}/auth/logout`, {
    method: 'POST',
    credentials: 'include'
  });
  const data = await response.json();
  console.log('Logout:', data);
  return data;
}

// Full flow example
async function fullExample() {
  try {
    // 1. Signup
    await signup();
    
    // 2. Create an app
    const app = await createApp();
    const appId = app.app.id;
    
    // 3. Create some data entries
    await createData(appId);
    await createData(appId);
    
    // 4. Get all data for the app
    await getDataByApp(appId, 1, 10);
    
    // 5. Search data
    await searchData(appId, 'test');
    
    // 6. Logout
    await logout();
    
  } catch (error) {
    console.error('Error:', error);
  }
}

// Run the example
// fullExample();

// Export for use in other files
export {
  signup,
  login,
  logout,
  createApp,
  getApps,
  createData,
  getDataByApp,
  getDataById,
  searchData
};
