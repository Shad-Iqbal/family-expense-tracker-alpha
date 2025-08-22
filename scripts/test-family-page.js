#!/usr/bin/env node

const http = require('http');

console.log('🧪 Testing Family Page API Endpoints...\n');

const BASE_URL = 'http://localhost:3001';

async function testEndpoint(path, method = 'GET') {
  return new Promise((resolve) => {
    const url = `${BASE_URL}${path}`;
    
    const options = {
      hostname: 'localhost',
      port: 3001,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      }
    };
    
    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        if (res.statusCode === 200 || res.statusCode === 401) {
          console.log(`✅ ${method} ${path} - Status: ${res.statusCode}`);
          if (res.statusCode === 401) {
            console.log('   (Expected: Requires authentication)');
          }
        } else {
          console.log(`❌ ${method} ${path} - Status: ${res.statusCode}`);
        }
        resolve(res.statusCode < 500);
      });
    });
    
    req.on('error', (err) => {
      console.log(`❌ ${method} ${path} - Error: ${err.message}`);
      resolve(false);
    });
    
    req.end();
  });
}

async function runTests() {
  const endpoints = [
    { path: '/api/families', method: 'GET' },
    { path: '/api/families', method: 'POST' },
    { path: '/api/families/members', method: 'GET' },
    { path: '/api/families/members', method: 'POST' },
  ];

  console.log('🔍 Testing API endpoints...\n');

  for (const endpoint of endpoints) {
    await testEndpoint(endpoint.path, endpoint.method);
  }

  console.log('\n📋 Test Results:');
  console.log('- 401 responses are expected (requires authentication)');
  console.log('- 200 responses indicate the endpoint is working');
  console.log('- 500 responses indicate server errors');
  
  console.log('\n🌐 To test the full flow:');
  console.log('1. Open http://localhost:3001 in your browser');
  console.log('2. Sign up/sign in with Clerk');
  console.log('3. Create a family');
  console.log('4. Check if the family page loads correctly');
}

runTests();
