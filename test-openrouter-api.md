# Testing OpenRouter API

To test the OpenRouter API from terminal, use this curl command:

```bash
curl -X POST https://openrouter.ai/api/v1/chat/completions \
  -H "Authorization: Bearer YOUR_OPENROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -H "HTTP-Referer: http://localhost:3000" \
  -H "X-Title: Image Creative Generator" \
  -d '{
    "model": "google/gemini-2.5-flash-image",
    "messages": [
      {
        "role": "user",
        "content": [
          {
            "type": "image_url",
            "image_url": {
              "url": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400"
            }
          },
          {
            "type": "text",
            "text": "Describe this image in detail."
          }
        ]
      }
    ],
    "max_tokens": 4096
  }'
```

**Important Notes:**
1. Replace `YOUR_OPENROUTER_API_KEY` with your actual API key
2. The `google/gemini-2.5-flash-image` model may be for image understanding/analysis, not image generation
3. If image generation is needed, consider using models like:
   - `stability-ai/stable-diffusion-xl`
   - `black-forest-labs/flux-pro`
   - `openai/dall-e-3`
   - `midjourney/midjourney` (if available)

If the model doesn't generate images but only analyzes them, we may need to:
1. Use a different model for image generation
2. Or use a two-step process: analyze → generate with another model

