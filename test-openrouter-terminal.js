// Test script for OpenRouter API with gemini-2.5-flash-image
// Run with: node test-openrouter-terminal.js

require('dotenv').config({ path: '.env.local' });

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

if (!OPENROUTER_API_KEY) {
  console.error('Error: OPENROUTER_API_KEY environment variable is not set');
  console.error('Make sure you have a .env.local file with OPENROUTER_API_KEY=your_key');
  process.exit(1);
}

async function testOpenRouter() {
  // Sample product image URL
  const testImageUrl = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400';
  
  const testPrompt = 'Create an Amazon-compliant product image with a pure white background. The product should be the main focus, professionally lit with studio-level effects.';

  console.log('='.repeat(60));
  console.log('Testing OpenRouter API');
  console.log('='.repeat(60));
  console.log('Model: google/gemini-2.5-flash-image');
  console.log('Image URL:', testImageUrl);
  console.log('Prompt:', testPrompt);
  console.log('API Key:', OPENROUTER_API_KEY.substring(0, 10) + '...');
  console.log('='.repeat(60));
  console.log();

  const requestBody = {
    model: 'google/gemini-2.5-flash-image',
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image_url',
            image_url: {
              url: testImageUrl,
            },
          },
          {
            type: 'text',
            text: testPrompt,
          },
        ],
      },
    ],
    max_tokens: 4096,
  };

  console.log('Request Body:');
  console.log(JSON.stringify(requestBody, null, 2));
  console.log();

  try {
    console.log('Sending request to OpenRouter...');
    const startTime = Date.now();
    
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'Image Creative Generator',
      },
      body: JSON.stringify(requestBody),
    });

    const duration = Date.now() - startTime;
    console.log(`Response received in ${duration}ms`);
    console.log('Status:', response.status, response.statusText);
    console.log('Headers:', Object.fromEntries(response.headers.entries()));
    console.log();

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Error Response:');
      console.error('Status:', response.status);
      try {
        const errorJson = JSON.parse(errorText);
        console.error('Error JSON:', JSON.stringify(errorJson, null, 2));
      } catch {
        console.error('Error Text:', errorText);
      }
      return;
    }

    const data = await response.json();
    console.log('✅ Success Response:');
    console.log(JSON.stringify(data, null, 2));
    console.log();

    // Try to extract content
    const message = data.choices?.[0]?.message?.content;
    console.log('Message Content Type:', typeof message);
    
    if (typeof message === 'string') {
      console.log('Message Content (first 500 chars):');
      console.log(message.substring(0, 500));
      if (message.length > 500) {
        console.log('... (truncated)');
      }
    } else if (Array.isArray(message)) {
      console.log('Message Content Array:');
      console.log(JSON.stringify(message, null, 2));
    }

  } catch (error) {
    console.error('❌ Fetch Error:');
    console.error('Message:', error.message);
    console.error('Stack:', error.stack);
    
    if (error.cause) {
      console.error('Cause:', error.cause);
    }
  }
}

testOpenRouter();

