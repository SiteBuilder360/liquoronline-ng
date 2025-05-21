const http = require('http');

function testLoginWithUsername() {
  console.log('\nTesting admin login with username...');
  
  // Prepare login data
  const data = JSON.stringify({
    username: 'sameer',
    password: 'admin123'
  });
  
  const options = {
    hostname: 'localhost',
    port: 8081,
    path: '/api/admin/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': data.length
    },
    timeout: 5000 // 5 second timeout
  };
  
  const req = http.request(options, (res) => {
    console.log(`Login response status code: ${res.statusCode}`);
    
    let responseData = '';
    res.on('data', (chunk) => {
      responseData += chunk;
    });
    
    res.on('end', () => {
      try {
        const parsedData = JSON.parse(responseData);
        console.log('Login response:', JSON.stringify(parsedData, null, 2));
      } catch (e) {
        console.log('Raw response data:', responseData);
      }
    });
  });
  
  req.on('error', (error) => {
    console.error('Error with login request:', error.message);
  });
  
  req.write(data);
  req.end();
}

function testLoginWithEmail() {
  console.log('Testing admin login with email...');
  
  // Prepare login data
  const data = JSON.stringify({
    username: 'sameerh64h@gmail.com',
    password: 'admin123'
  });
  
  const options = {
    hostname: 'localhost',
    port: 8081,
    path: '/api/admin/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': data.length
    },
    timeout: 5000 // 5 second timeout
  };
  
  const req = http.request(options, (res) => {
    console.log(`Login response status code: ${res.statusCode}`);
    
    let responseData = '';
    res.on('data', (chunk) => {
      responseData += chunk;
    });
    
    res.on('end', () => {
      try {
        const parsedData = JSON.parse(responseData);
        console.log('Login response:', JSON.stringify(parsedData, null, 2));
        // After email test is done, try username
        testLoginWithUsername();
      } catch (e) {
        console.log('Raw response data:', responseData);
      }
    });
  });
  
  req.on('error', (error) => {
    console.error('Error with login request:', error.message);
  });
  
  req.write(data);
  req.end();
}

// Execute the tests
testLoginWithEmail(); 