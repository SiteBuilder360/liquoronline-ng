import fetch from 'node-fetch';

async function testMinIOConnection() {
  try {
    console.log('Testing MinIO connection...');
    const response = await fetch('http://localhost:5000/api/upload/test-connection');
    
    console.log('Response status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('MinIO connection test result:', data);
      return true;
    } else {
      const error = await response.text();
      console.error('MinIO connection test failed:', error);
      return false;
    }
  } catch (error) {
    console.error('Error testing MinIO connection:', error);
    return false;
  }
}

testMinIOConnection()
  .then(result => {
    console.log('Test completed with result:', result);
  })
  .catch(err => {
    console.error('Test failed with error:', err);
  }); 