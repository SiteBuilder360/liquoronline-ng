const http = require('http');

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
  }
};

console.log('Sending login request...');

const req = http.request(options, (res) => {
  console.log(`STATUS: ${res.statusCode}`);
  
  let body = '';
  res.on('data', (chunk) => {
    body += chunk;
  });
  
  res.on('end', () => {
    try {
      const parsedBody = JSON.parse(body);
      console.log('PARSED RESPONSE:', JSON.stringify(parsedBody, null, 2));
      
      if (parsedBody.requiresTwoFactor) {
        console.log('Two-factor authentication is required');
        console.log('Email:', parsedBody.email);
        console.log('2FA Method:', parsedBody.twoFactorMethod);
      } else if (parsedBody.success) {
        console.log('Login successful!');
        console.log('Admin info:', parsedBody.admin);
      } else {
        console.log('Login failed:', parsedBody.message);
      }
    } catch (e) {
      console.log('Raw response:', body);
    }
  });
});

req.on('error', (e) => {
  console.error(`Problem with request: ${e.message}`);
});

req.write(data);
req.end(); 