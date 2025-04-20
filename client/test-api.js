import fetch from 'node-fetch';

async function testPresignedUrl() {
  console.log('Testing presigned URL endpoint...');
  
  try {
    const response = await fetch('http://localhost:5000/api/upload/presigned-url', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fileName: 'test-image.jpg',
        contentType: 'image/jpeg',
      }),
    });
    
    console.log('Status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('Presigned URL:', data.presignedUrl);
      console.log('Public URL:', data.publicUrl);
    } else {
      try {
        const errorJson = await response.json();
        console.error('Error response (JSON):', errorJson);
      } catch (e) {
        const errorText = await response.text();
        console.error('Error response (Text):', errorText || 'Empty response');
      }
    }
  } catch (error) {
    console.error('Error making request:', error);
  }
}

testPresignedUrl(); 