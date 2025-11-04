/**
 * OpenRouter API helper for image generation using Google Gemini 2.5 Flash Image
 */

interface GenerateImageParams {
  imageUrl: string
  prompt: string
}

interface GenerateImageResult {
  imageUrl: string
  rawResponse?: any
  responseDetails?: {
    status: number
    statusText: string
    messageType: 'string' | 'array' | 'unknown'
    messageLength?: number
    messagePreview?: string
    detectedFormat?: string
    hasImagesArray?: boolean
    imagesCount?: number
  }
}

interface OpenRouterResponse {
  id: string
  choices: Array<{
    index: number
    message: {
      role: string
      content?: string | Array<{
        type: string
        image_url?: { url: string }
        text?: string
      }>
      images?: Array<{
        type: string
        image_url: {
          url: string
        }
        index?: number
      }>
    }
  }>
}

/**
 * Generate an image using OpenRouter API with Gemini 2.5 Flash Image model
 */
export async function generateImage({
  imageUrl,
  prompt,
}: GenerateImageParams): Promise<GenerateImageResult> {
  const apiKey = process.env.OPENROUTER_API_KEY

  if (!apiKey) {
    const error = 'OPENROUTER_API_KEY is not set'
    console.error('❌', error)
    throw new Error(error)
  }

  const requestBody = {
    model: 'google/gemini-2.5-flash-image',
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image_url',
            image_url: {
              url: imageUrl,
            },
          },
          {
            type: 'text',
            text: prompt,
          },
        ],
      },
    ],
    max_tokens: 4096,
  }

  console.log('📤 Calling OpenRouter API:')
  console.log('  Model:', requestBody.model)
  console.log('  Image URL:', imageUrl)
  console.log('  Prompt (first 100 chars):', prompt.substring(0, 100) + '...')
  console.log('  Request body size:', JSON.stringify(requestBody).length, 'bytes')

  const startTime = Date.now()

  try {
    // OpenRouter API endpoint
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
        'X-Title': 'Image Creative Generator',
      },
      body: JSON.stringify(requestBody),
    })

    const duration = Date.now() - startTime
    console.log(`⏱️  Response received in ${duration}ms`)
    console.log('  Status:', response.status, response.statusText)
    console.log('  Headers:', Object.fromEntries(response.headers.entries()))

    if (!response.ok) {
      let errorText: string
      let errorData: any = null
      try {
        errorText = await response.text()
        // Try to parse as JSON
        try {
          errorData = JSON.parse(errorText)
        } catch {
          // Not JSON, keep as text
        }
      } catch (textError) {
        errorText = `Failed to read error response: ${textError}`
      }

      console.error('❌ OpenRouter API Error:')
      console.error('  Status:', response.status)
      console.error('  Status Text:', response.statusText)
      console.error('  Error Response:', errorText)
      if (errorData) {
        console.error('  Parsed Error:', JSON.stringify(errorData, null, 2))
      }

      const errorMessage = `OpenRouter API error (${response.status}): ${errorData?.error?.message || errorData?.error || errorText}`
      
      // Include raw error response in the error
      const error = new Error(errorMessage) as Error & { rawResponse?: any }
      error.rawResponse = errorData || errorText
      throw error
    }

    const data: OpenRouterResponse = await response.json()
    console.log('✅ Successfully received response')
    console.log('  Response ID:', data.id)
    console.log('  Choices count:', data.choices?.length || 0)
    console.log('  Full response structure:', JSON.stringify(data, null, 2))

    const messageObj = data.choices[0]?.message
    const message = messageObj?.content
    const images = messageObj?.images
    
    console.log('  Message has images array:', !!images)
    console.log('  Images count:', images?.length || 0)
    console.log('  Message content type:', typeof message)
    console.log('  Message is array:', Array.isArray(message))
    
    const responseDetails = {
      status: response.status,
      statusText: response.statusText,
      messageType: (typeof message === 'string' ? 'string' : Array.isArray(message) ? 'array' : 'unknown') as 'string' | 'array' | 'unknown',
      messageLength: typeof message === 'string' ? message.length : undefined,
      messagePreview: typeof message === 'string' ? message.substring(0, 500) : undefined,
      detectedFormat: undefined as string | undefined,
      hasImagesArray: !!images,
      imagesCount: images?.length || 0,
    }

    // FIRST: Check if there's an images array (this is the primary way Gemini returns images)
    if (images && images.length > 0) {
      const firstImage = images[0]
      if (firstImage?.image_url?.url) {
        const imageUrl = firstImage.image_url.url
        console.log('  ✅ Found image in message.images array')
        console.log('  Image URL type:', imageUrl.startsWith('data:') ? 'data URL' : 'HTTP URL')
        console.log('  Image URL length:', imageUrl.length)
        console.log('  Image URL preview:', imageUrl.substring(0, 100))
        
        responseDetails.detectedFormat = 'message.images array (base64 data URL)'
        return {
          imageUrl: imageUrl,
          rawResponse: data,
          responseDetails,
        }
      }
    }
    
    console.log('  ⚠️  No image found in message.images, checking message.content...')

    if (typeof message === 'string') {
      console.log('  Message length:', message.length)
      console.log('  Message preview (first 200 chars):', message.substring(0, 200))
      
      // If content is a string, it might be a base64 image or URL
      // Check if it's a URL
      if (message.startsWith('http://') || message.startsWith('https://')) {
        console.log('  Detected URL')
        responseDetails.detectedFormat = 'URL'
        return {
          imageUrl: message,
          rawResponse: data,
          responseDetails,
        }
      }
      
      // If it's base64 data URL, return as is
      if (message.startsWith('data:')) {
        console.log('  Detected data URL')
        responseDetails.detectedFormat = 'data URL'
        return {
          imageUrl: message,
          rawResponse: data,
          responseDetails,
        }
      }
      
      // If it's a markdown image link, extract URL
      const markdownMatch = message.match(/!\[.*?\]\((.*?)\)/)
      if (markdownMatch && markdownMatch[1]) {
        console.log('  Detected markdown image link')
        responseDetails.detectedFormat = 'markdown link'
        return {
          imageUrl: markdownMatch[1],
          rawResponse: data,
          responseDetails,
        }
      }
      
      // Check if it's base64 encoded image data (common patterns)
      // Base64 strings are typically longer and contain only base64 chars
      // Remove all whitespace first to check
      const cleanedMessage = message.trim().replace(/\s+/g, '')
      const base64Pattern = /^[A-Za-z0-9+/=]+$/
      
      // More lenient base64 detection - check if it looks like base64
      // Base64 images are typically very long (thousands of characters)
      // Check if at least 80% of characters are valid base64 (accounting for padding)
      const validBase64Chars = cleanedMessage.match(/[A-Za-z0-9+/=]/g)?.length || 0
      const validRatio = cleanedMessage.length > 0 ? validBase64Chars / cleanedMessage.length : 0
      const isLikelyBase64 = validRatio > 0.8 && cleanedMessage.length > 50
      
      // Also check for base64 signatures even if pattern doesn't match perfectly
      const hasBase64Signature = cleanedMessage.startsWith('/9j/') || 
                                  cleanedMessage.startsWith('iVBORw0KGgo') ||
                                  cleanedMessage.startsWith('UklGR') ||
                                  cleanedMessage.startsWith('R0lGOD')
      
      if (isLikelyBase64 || hasBase64Signature) {
        // Determine MIME type from base64 signature
        let mimeType = 'image/png' // default
        if (cleanedMessage.startsWith('/9j/') || cleanedMessage.startsWith('iVBORw0KGgoAAAANSUhEUg')) {
          mimeType = 'image/jpeg'
        } else if (cleanedMessage.startsWith('iVBORw0KGgo')) {
          mimeType = 'image/png'
        } else if (cleanedMessage.startsWith('UklGR')) {
          mimeType = 'image/webp'
        } else if (cleanedMessage.startsWith('R0lGOD')) {
          mimeType = 'image/gif'
        } else {
          // If we detected base64 but no signature, try to decode and check
          // For now, default to PNG if length suggests it's an image
          if (cleanedMessage.length > 1000) {
            mimeType = 'image/png' // Most likely PNG for AI-generated images
          }
        }
        
        console.log('  Detected base64 image, type:', mimeType, 'length:', cleanedMessage.length)
        responseDetails.detectedFormat = `base64 (${mimeType})`
        // Return data URL with cleaned base64
        return {
          imageUrl: `data:${mimeType};base64,${cleanedMessage}`,
          rawResponse: data,
          responseDetails,
        }
      }
      
      // Log detailed information about the unexpected format
      console.error('  ❌ Unexpected string format')
      console.error('  Full message length:', message.length)
      console.error('  First 1000 chars:', message.substring(0, 1000))
      console.error('  Last 200 chars:', message.substring(Math.max(0, message.length - 200)))
      console.error('  Contains http:', message.includes('http'))
      console.error('  Contains data:', message.includes('data:'))
      console.error('  Contains markdown:', message.includes('!['))
      
      // Check if it's a text description instead of an image
      if (message.length < 1000 && !message.includes('base64') && !message.includes('http')) {
        console.error('  ⚠️  Response appears to be a text description, not an image')
        console.error('  Full message:', message)
        throw new Error(`OpenRouter returned text instead of image: ${message.substring(0, 200)}`)
      }
      
      // Last resort: try to extract base64 from the message if it's long enough
      // Sometimes the response might have text around base64 data
      if (message.length > 500) {
        console.log('  Attempting to extract base64 from mixed content...')
        // Try to find a long base64-like sequence in the message
        const base64Match = cleanedMessage.match(/[A-Za-z0-9+/=]{100,}/g)
        if (base64Match && base64Match[0]) {
          const extractedBase64 = base64Match[0]
          console.log('  Extracted base64 sequence, length:', extractedBase64.length)
          // Determine type from extracted sequence
          let mimeType = 'image/png'
          if (extractedBase64.startsWith('/9j/')) {
            mimeType = 'image/jpeg'
          } else if (extractedBase64.startsWith('iVBORw0KGgo')) {
            mimeType = 'image/png'
          }
          responseDetails.detectedFormat = `extracted base64 (${mimeType})`
          return {
            imageUrl: `data:${mimeType};base64,${extractedBase64}`,
            rawResponse: data,
            responseDetails,
          }
        }
      }
      
      responseDetails.detectedFormat = 'unexpected format'
      throw new Error(`Unexpected response format from OpenRouter: string content does not match expected image formats. Length: ${message.length}, Preview: ${message.substring(0, 200)}`)
    }

    if (Array.isArray(message)) {
      console.log('  Message array length:', message.length)
      message.forEach((item, index) => {
        console.log(`  Item ${index}:`, { type: item.type, hasImageUrl: !!item.image_url, hasText: !!item.text })
      })
      // Find image_url in the array
      const imageContent = message.find((item) => item.type === 'image_url')
      if (imageContent?.image_url?.url) {
        console.log('  Found image_url in array:', imageContent.image_url.url.substring(0, 100))
        responseDetails.detectedFormat = 'array image_url'
        return {
          imageUrl: imageContent.image_url.url,
          rawResponse: data,
          responseDetails,
        }
      }
      // Check for text content that might contain image URLs
      const textContent = message.find((item) => item.type === 'text')
      if (textContent?.text) {
        const urlMatch = textContent.text.match(/https?:\/\/[^\s\)]+/)
        if (urlMatch) {
          console.log('  Found URL in text content:', urlMatch[0])
          responseDetails.detectedFormat = 'array text with URL'
          return {
            imageUrl: urlMatch[0],
            rawResponse: data,
            responseDetails,
          }
        }
        console.log('  Text content (first 500 chars):', textContent.text.substring(0, 500))
      }
      console.error('  No image URL found in message array')
      responseDetails.detectedFormat = 'array (no image found)'
      throw new Error('No image URL found in response array')
    }

    console.error('  Unexpected message format:', typeof message, Array.isArray(message))
    responseDetails.detectedFormat = `unexpected (${typeof message})`
    throw new Error(`Unexpected response format from OpenRouter: message is ${typeof message}`)
  } catch (error) {
    if (error instanceof Error && error.message.includes('OpenRouter API error')) {
      // Already logged, re-throw
      throw error
    }
    console.error('❌ Unexpected error in generateImage:')
    console.error('  Error:', error)
    console.error('  Stack:', error instanceof Error ? error.stack : 'No stack')
    throw error
  }
}

/**
 * Download image from URL and convert to buffer
 * Handles both HTTP URLs and base64 data URLs
 */
export async function downloadImage(url: string): Promise<Buffer> {
  // Handle base64 data URLs
  if (url.startsWith('data:')) {
    const base64Data = url.split(',')[1]
    if (!base64Data) {
      throw new Error('Invalid data URL format')
    }
    return Buffer.from(base64Data, 'base64')
  }

  // Handle HTTP/HTTPS URLs
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Failed to download image: ${response.statusText}`)
  }
  const arrayBuffer = await response.arrayBuffer()
  return Buffer.from(arrayBuffer)
}

