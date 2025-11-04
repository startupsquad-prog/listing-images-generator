// Test script for OpenRouter API
// Run with: node test-openrouter.js

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

if (!OPENROUTER_API_KEY) {
  console.error('Error: OPENROUTER_API_KEY environment variable is not set');
  process.exit(1);
}

async function testOpenRouter() {
  const testImageUrl = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400'; // Sample product image
  
  const testPrompt = 'Create an Amazon-compliant product image with a pure white background. The product should be the main focus, professionally lit with studio-level effects.';

  console.log('Testing OpenRouter API...');
  console.log('Model: google/gemini-2.5-flash-image');
  console.log('Image URL:', testImageUrl);
  console.log('Prompt:', testPrompt);
  console.log('---\n');

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'Image Creative Generator',
      },
      body: JSON.stringify({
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
      }),
    });

    console.log('Response Status:', response.status);
    console.log('Response Headers:', Object.fromEntries(response.headers.entries()));
    console.log('---\n');

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error Response:', errorText);
      return;
    }

    const data = await response.json();
    console.log('Response Data:', JSON.stringify(data, null, 2));
    console.log('---\n');

    // Try to extract content
    const message = data.choices?.[0]?.message?.content;
    console.log('Message Content Type:', typeof message);
    console.log('Message Content:', typeof message === 'string' ? message.substring(0, 200) : JSON.stringify(message, null, 2));

  } catch (error) {
    console.error('Error:', error.message);
    console.error('Stack:', error.stack);
  }
}

testOpenRouter();

