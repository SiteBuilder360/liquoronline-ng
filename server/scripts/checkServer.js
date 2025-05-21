const http = require('http');

function checkServerStatus() {
  console.log('Testing server connection...');
  
  const options = {
    hostname: 'localhost',
    port: 8081,
    path: '/',
    method: 'GET',
    timeout: 3000 // 3 second timeout
  };
  
  const req = http.request(options, (res) => {
    console.log(`Server responded with status code: ${res.statusCode}`);
    console.log('Server headers:', res.headers);
    
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      console.log('Server is running and responding to requests');
      if (data.length < 1000) {
        console.log('Response data:', data);
      } else {
        console.log('Response data received (too long to display)');
      }
    });
  });
  
  req.on('error', (error) => {
    console.error('Error connecting to server:', error.message);
    console.log('Make sure the server is running on port 8081');
  });
  
  req.on('timeout', () => {
    console.error('Request timed out. Server is not responding within 3 seconds.');
    req.destroy();
  });
  
  req.end();
}

// Try checking the server status
checkServerStatus(); 