#!/usr/bin/env node

const http = require('http');

const BASE_URL = 'http://localhost:3001';

const testPages = [
  { path: '/', name: 'Home Page' },
  { path: '/sign-up', name: 'Sign Up Page' },
  { path: '/sign-in', name: 'Sign In Page' },
];

console.log('🧪 Testing Application Pages...\n');

async function testPage(path, name) {
  return new Promise((resolve) => {
    const url = `${BASE_URL}${path}`;
    
    http.get(url, (res) => {
      if (res.statusCode === 200) {
        console.log(`✅ ${name} - ${url}`);
        resolve(true);
      } else {
        console.log(`❌ ${name} - Status: ${res.statusCode}`);
        resolve(false);
      }
    }).on('error', (err) => {
      console.log(`❌ ${name} - Error: ${err.message}`);
      resolve(false);
    });
  });
}

async function runTests() {
  let passed = 0;
  let total = testPages.length;

  for (const page of testPages) {
    const success = await testPage(page.path, page.name);
    if (success) passed++;
  }

  console.log(`\n📊 Results: ${passed}/${total} pages working`);
  
  if (passed === total) {
    console.log('🎉 All tests passed! Your app is ready.');
    console.log('\n🌐 Open your browser and visit:');
    console.log(`   ${BASE_URL}`);
    console.log('\n📋 Next steps:');
    console.log('1. Test the sign-up flow');
    console.log('2. Create a family');
    console.log('3. Test the dashboard');
  } else {
    console.log('⚠️  Some issues detected. Check the server logs.');
  }
}

runTests();
