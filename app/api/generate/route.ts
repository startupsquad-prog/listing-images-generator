import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseAdminClient } from '@/lib/supabase/server-storage'
import { generateImage, downloadImage } from '@/lib/openrouter'

export const runtime = 'nodejs'
export const maxDuration = 300 // 5 minutes for long-running generation

interface GenerationPrompt {
  prompt: string
  title: string
  column: string
  urlColumn: string
}

interface ProgressStep {
  id: string
  type: 'pending' | 'processing' | 'completed' | 'error'
  title: string
  description?: string
  progress?: number
  imagePreview?: string
}

// Helper function to get progress steps structure
function createProgressSteps(promptTitles: string[]): ProgressStep[] {
  return promptTitles.map((title, index) => ({
    id: `step-${index + 1}`,
    type: 'pending' as const,
    title,
  }))
}

export async function POST(request: NextRequest) {
  let id: string | undefined
  const progressSteps: ProgressStep[] = []
  
  try {
    const body = await request.json()
    id = body.id

    if (!id) {
      return NextResponse.json(
        { error: 'Record ID is required' },
        { status: 400 }
      )
    }

    const supabase = createSupabaseAdminClient()

    // Fetch prompts from database
    const { data: promptsData, error: promptsError } = await supabase
      .from('prompts')
      .select('*')
      .eq('is_active', true)
      .order('prompt_number', { ascending: true })

    if (promptsError || !promptsData || promptsData.length === 0) {
      console.error('Error fetching prompts:', promptsError)
      // Fallback to default prompts if database fails
      const defaultPrompts: GenerationPrompt[] = [
        {
          prompt: 'Create an Amazon-compliant product image with a pure white background. The product should be the main focus, professionally lit with studio-level effects.',
          title: 'White Background Product Shot',
          column: 'prompt_1',
          urlColumn: 'generated_image_1_url',
        },
        {
          prompt: 'Generate a lifestyle product image showing the product in an attractive, realistic use case setting with elegant text highlights.',
          title: 'Lifestyle Setting',
          column: 'prompt_2',
          urlColumn: 'generated_image_2_url',
        },
        {
          prompt: 'Create a creative product image with a vibrant, eye-catching background and professional isolation.',
          title: 'Creative Vibrant Background',
          column: 'prompt_3',
          urlColumn: 'generated_image_3_url',
        },
        {
          prompt: 'Generate a professional studio product image with premium lighting effects and feature callouts.',
          title: 'Studio Premium Lighting',
          column: 'prompt_4',
          urlColumn: 'generated_image_4_url',
        },
        {
          prompt: 'Create a sales-optimized product image with layered graphics and strategic text placement.',
          title: 'Sales-Optimized Design',
          column: 'prompt_5',
          urlColumn: 'generated_image_5_url',
        },
      ]
      
      const prompts: GenerationPrompt[] = defaultPrompts.map((p, i) => ({
        ...p,
        column: `prompt_${i + 1}`,
        urlColumn: `generated_image_${i + 1}_url`,
      }))
      
      return await generateImages(supabase, id, prompts, progressSteps)
    }

    // Map database prompts to GenerationPrompt format
    const prompts: GenerationPrompt[] = promptsData.map((p) => ({
      prompt: p.prompt,
      title: p.title,
      column: `prompt_${p.prompt_number}`,
      urlColumn: `generated_image_${p.prompt_number}_url`,
    }))

    return await generateImages(supabase, id, prompts, progressSteps)
  } catch (error) {
    console.error('Generation error:', error)
    return NextResponse.json(
      {
        error: 'Failed to generate images',
        details: error instanceof Error ? error.message : 'Unknown error',
        progressSteps,
      },
      { status: 500 }
    )
  }
}

async function generateImages(
  supabase: ReturnType<typeof createSupabaseAdminClient>,
  id: string,
  prompts: GenerationPrompt[],
  progressSteps: ProgressStep[]
) {
  // Initialize progress steps
  prompts.forEach((p, i) => {
    progressSteps.push({
      id: `step-${i + 1}`,
      type: 'pending',
      title: p.title,
    })
  })

    // Fetch the record

  const { data: record, error: fetchError } = await supabase
    .from('image_creatives')
    .select('*')
    .eq('id', id)
    .single()

  if (fetchError || !record) {
    return NextResponse.json(
      { 
        error: 'Record not found', 
        details: fetchError?.message,
        progressSteps,
      },
      { status: 404 }
    )
  }

  if (!record.original_image_url) {
    return NextResponse.json(
      { 
        error: 'Original image URL not found in record',
        progressSteps,
      },
      { status: 400 }
    )
  }

  // Update status to generating
  await supabase
    .from('image_creatives')
    .update({ status: 'generating' })
    .eq('id', id)

  // Generate each image
  for (let i = 0; i < prompts.length; i++) {
    const { prompt, title, column, urlColumn } = prompts[i]

    try {
      // Update progress step to processing
      if (progressSteps[i]) {
        progressSteps[i].type = 'processing'
        progressSteps[i].description = 'Crafting your creative variation...'
        progressSteps[i].progress = 20
      }

      // Update progress
      if (progressSteps[i]) {
        progressSteps[i].progress = 40
        progressSteps[i].description = 'Applying professional effects...'
      }

      const generateResult = await generateImage({
        imageUrl: record.original_image_url,
        prompt,
      })

      const generatedImageUrl = generateResult.imageUrl
      
      if (!generatedImageUrl.startsWith('data:')) {
        throw new Error(`Expected data URL but got: ${generatedImageUrl.substring(0, 100)}`)
      }

      // Update progress
      if (progressSteps[i]) {
        progressSteps[i].progress = 60
        progressSteps[i].description = 'Processing image data...'
      }

      const imageBuffer = await downloadImage(generateResult.imageUrl)

      // Extract MIME type
      let detectedMimeType = 'image/png'
      if (generatedImageUrl.startsWith('data:')) {
        const mimeMatch = generatedImageUrl.match(/data:([^;]+)/)
        if (mimeMatch && mimeMatch[1]) {
          detectedMimeType = mimeMatch[1]
        }
      }

      // Determine file extension
      const mimeToExt: Record<string, string> = {
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp',
        'image/gif': 'gif',
      }
      const fileExt = mimeToExt[detectedMimeType] || 'png'

      // Upload to Supabase Storage
      const fileName = `${id}/generated-${i + 1}-${Date.now()}.${fileExt}`
      const filePath = `generated/${fileName}`

      // Update progress
      if (progressSteps[i]) {
        progressSteps[i].progress = 80
        progressSteps[i].description = 'Finalizing your image...'
      }

      const { error: uploadError } = await supabase.storage
        .from('image-uploads')
        .upload(filePath, imageBuffer, {
          contentType: detectedMimeType,
          upsert: false,
        })

      if (uploadError) {
        console.error(`Upload error for image ${i + 1}:`, uploadError)
        if (progressSteps[i]) {
          progressSteps[i].type = 'error'
          progressSteps[i].description = 'Upload failed. Please try again.'
        }
        continue
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('image-uploads')
        .getPublicUrl(filePath)

      const publicUrl = urlData.publicUrl

      // Update database
      await supabase
        .from('image_creatives')
        .update({
          [urlColumn]: publicUrl,
          [column]: prompt,
        })
        .eq('id', id)

      // Update progress to completed
      if (progressSteps[i]) {
        progressSteps[i].type = 'completed'
        progressSteps[i].description = 'Ready!'
        progressSteps[i].progress = 100
        progressSteps[i].imagePreview = publicUrl
      }
    } catch (error) {
      console.error(`Error generating image ${i + 1}:`, error)
      if (progressSteps[i]) {
        progressSteps[i].type = 'error'
        progressSteps[i].description = error instanceof Error ? error.message : 'Generation failed'
      }
      // Continue with next image
    }
  }

  // Update status to completed
  const completedCount = progressSteps.filter(s => s.type === 'completed').length
  if (completedCount > 0) {
    await supabase
      .from('image_creatives')
      .update({
        status: 'completed',
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
  } else {
    await supabase
      .from('image_creatives')
      .update({
        status: 'error',
        error_message: 'All image generations failed',
      })
      .eq('id', id)
  }

  // Fetch updated record
  const { data: updatedRecord } = await supabase
    .from('image_creatives')
    .select('*')
    .eq('id', id)
    .single()

  return NextResponse.json({
    success: true,
    record: updatedRecord,
    progressSteps,
  })
}

