const fetch = require('node-fetch');

async function testAdminLogin() {
  try {
    console.log('Testing admin login API with email...');
    
    try {
      let response = await fetch('http://localhost:8081/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: 'sameerh64h@gmail.com',
          password: 'admin123'
        }),
        timeout: 5000 // 5 second timeout
      });
      
      let data = await response.json();
      
      console.log('Response status with email:', response.status);
      console.log('Response data with email:', JSON.stringify(data, null, 2));
    } catch (err) {
      console.error('Error with email login test:', err.message);
    }
    
    console.log('\nTesting admin login API with username...');
    
    try {
      let response = await fetch('http://localhost:8081/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: 'sameer',
          password: 'admin123'
        }),
        timeout: 5000 // 5 second timeout
      });
      
      let data = await response.json();
      
      console.log('Response status with username:', response.status);
      console.log('Response data with username:', JSON.stringify(data, null, 2));
    } catch (err) {
      console.error('Error with username login test:', err.message);
    }
  } catch (error) {
    console.error('Overall error testing login API:', error.message);
  }
}

// Check if server is running first
fetch('http://localhost:8081/api/admin/me')
  .then(() => {
    console.log('Server is running, proceeding with login tests');
    testAdminLogin();
  })
  .catch(err => {
    console.error('Server is not running or not responding:', err.message);
    console.log('Please make sure the server is running with: npm start');
  }); 