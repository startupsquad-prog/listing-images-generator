'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { createSupabaseClient } from '@/lib/supabase/client'
import { Loader2, Upload, Image as ImageIcon } from 'lucide-react'
import Image from 'next/image'
import { ChainOfThoughtProgress, ProgressStep } from '@/components/ai-elements/elements/chain-of-thought-progress'
import { Topbar } from '@/components/topbar'

interface ImageCreative {
  id: string
  original_image_url: string
  generated_image_1_url: string | null
  generated_image_2_url: string | null
  generated_image_3_url: string | null
  generated_image_4_url: string | null
  generated_image_5_url: string | null
  status: 'pending' | 'generating' | 'completed' | 'error'
  error_message: string | null
  created_at: string
  updated_at: string
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [generating, setGenerating] = useState<string | null>(null)
  const [records, setRecords] = useState<ImageCreative[]>([])
  const [loading, setLoading] = useState(true)
  const [progressSteps, setProgressSteps] = useState<Record<string, ProgressStep[]>>({})
  const [showProgress, setShowProgress] = useState<Record<string, boolean>>({})

  const supabase = createSupabaseClient()

  // Fetch records on mount and set up real-time subscription
  useEffect(() => {
    fetchRecords()

    // Set up real-time subscription for status updates
    const channel = supabase
      .channel('image_creatives_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'image_creatives',
        },
        () => {
          fetchRecords()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const fetchRecords = async () => {
    try {
      const { data, error } = await supabase
        .from('image_creatives')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setRecords(data || [])
    } catch (error) {
      console.error('Error fetching records:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
    }
  }

  const handleUpload = async () => {
    if (!file) return

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Upload failed')
      }

      const data = await response.json()
      await fetchRecords()
      setFile(null)
      // Reset file input
      const fileInput = document.getElementById('file-input') as HTMLInputElement
      if (fileInput) fileInput.value = ''
    } catch (error) {
      console.error('Upload error:', error)
      alert(error instanceof Error ? error.message : 'Failed to upload image')
    } finally {
      setUploading(false)
    }
  }

  const handleGenerate = async (id: string) => {
    setGenerating(id)
    setProgressSteps((prev) => ({ ...prev, [id]: [] }))
    setShowProgress((prev) => ({ ...prev, [id]: true }))
    
    try {
      console.log('Starting generation for:', id)
      
      let response: Response
      try {
        response = await fetch('/api/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ id }),
        })
      } catch (fetchError) {
        // Network error - the fetch itself failed
        const errorMessage = fetchError instanceof Error 
          ? fetchError.message 
          : 'Network error: Failed to connect to server'
        
        console.error('Fetch error:', fetchError)
        
        setProgressSteps((prev) => ({
          ...prev,
          [id]: [
            {
              id: 'error-network',
              type: 'error',
              title: 'Network Error',
              description: 'Failed to connect to the server. Please check your connection and try again.',
            },
          ],
        }))
        
        throw new Error(errorMessage)
      }

      console.log('Generate response status:', response.status)

      const responseText = await response.text()
      let data: any
      try {
        data = JSON.parse(responseText)
      } catch {
        data = { error: responseText || 'Generation failed' }
      }

      if (!response.ok) {
        console.error('Generation API error:', data)
        
        // Convert progress steps from API response
        const steps: ProgressStep[] = data.progressSteps || []
        setProgressSteps((prev) => ({ ...prev, [id]: steps }))
        
        throw new Error(data.error || data.details || 'Generation failed')
      }

      console.log('Generation completed:', data)
      
      // Update progress steps from API response
      if (data.progressSteps) {
        setProgressSteps((prev) => ({ ...prev, [id]: data.progressSteps }))
      }
      
      // Refresh records to show updated status
      await fetchRecords() 
        ? data.logs.map((log: any) => ({
            id: log.id,
            type: log.type as ChainOfThoughtStep['type'],
            content: log.content,
            imageUrl: log.imageUrl,
            timestamp: log.timestamp ? new Date(log.timestamp) : new Date(),
          }))
        : []
      
      setErrorLogs((prev) => ({ ...prev, [id]: logs }))
      await fetchRecords()
    } catch (error) {
      console.error('Generation error:', error)
      
      // If we don't have logs yet, add an error log
      if (!errorLogs[id] || errorLogs[id].length === 0) {
        setErrorLogs((prev) => ({
          ...prev,
          [id]: [
            {
              id: 'error-fallback',
              type: 'error',
              content: error instanceof Error 
                ? `Error: ${error.message}\n\nStack trace:\n${error.stack || ''}` 
                : 'Failed to generate images',
              timestamp: new Date(),
            },
          ],
        }))
      }
      
      await fetchRecords()
    } finally {
      setGenerating(null)
    }
  }
  
  const toggleProgress = (id: string) => {
    setShowProgress((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const getStatusBadge = (status: ImageCreative['status']) => {
    const variants = {
      pending: { variant: 'secondary' as const, label: 'Pending' },
      generating: { variant: 'default' as const, label: 'Generating...' },
      completed: { variant: 'default' as const, label: 'Completed' },
      error: { variant: 'destructive' as const, label: 'Error' },
    }

    const config = variants[status]
    return <Badge variant={config.variant}>{config.label}</Badge>
  }

  const getGeneratedImages = (record: ImageCreative) => {
    return [
      record.generated_image_1_url,
      record.generated_image_2_url,
      record.generated_image_3_url,
      record.generated_image_4_url,
      record.generated_image_5_url,
    ].filter(Boolean) as string[]
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <Topbar />
      <div className="max-w-7xl mx-auto p-8 space-y-8">

        <Card>
          <CardHeader>
            <CardTitle>Upload Image</CardTitle>
            <CardDescription>
              Upload a product image to start generating creative variations
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <Input
                  id="file-input"
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={handleFileChange}
                  disabled={uploading}
                />
              </div>
              <Button
                onClick={handleUpload}
                disabled={!file || uploading}
              >
                {uploading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    Upload
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Image Records</CardTitle>
            <CardDescription>
              View uploaded images and their generated creatives
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : records.length === 0 ? (
              <div className="text-center py-8 text-zinc-500">
                No images uploaded yet
              </div>
            ) : (
              <div className="space-y-6">
                {records.map((record) => (
                  <Card key={record.id}>
                    <CardContent className="pt-6">
                      <div className="space-y-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-4">
                            <div className="relative w-24 h-24 rounded-lg overflow-hidden border">
                              <Image
                                src={record.original_image_url}
                                alt="Original"
                                fill
                                className="object-cover"
                              />
                            </div>
                            <div>
                              <div className="flex items-center gap-2 mb-2">
                                {getStatusBadge(record.status)}
                              </div>
                              <p className="text-sm text-zinc-500">
                                {new Date(record.created_at).toLocaleString()}
                              </p>
                              {record.error_message && (
                                <p className="text-sm text-destructive mt-1">
                                  {record.error_message}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {(progressSteps[record.id] && progressSteps[record.id].length > 0) && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => toggleProgress(record.id)}
                              >
                                {showProgress[record.id] ? 'Hide' : 'Show'} Progress
                              </Button>
                            )}
                            {record.status === 'pending' && (
                              <Button
                                onClick={() => handleGenerate(record.id)}
                                disabled={generating === record.id}
                              >
                                {generating === record.id ? (
                                  <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Generating...
                                  </>
                                ) : (
                                  'Generate Creatives'
                                )}
                              </Button>
                            )}
                            {record.status === 'generating' && (
                              <div className="flex items-center gap-2 text-sm text-zinc-500">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Generating images...
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Progress Display */}
                        {showProgress[record.id] && progressSteps[record.id] && progressSteps[record.id].length > 0 && (
                          <div className="mt-6 border-t pt-6">
                            <ChainOfThoughtProgress steps={progressSteps[record.id]} />
                          </div>
                        )}

                        {record.status === 'completed' && (
                          <div>
                            <h3 className="font-semibold mb-3">Generated Images</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                              {getGeneratedImages(record).map((url, index) => (
                                <div
                                  key={index}
                                  className="relative aspect-square rounded-lg overflow-hidden border"
                                >
                                  <Image
                                    src={url}
                                    alt={`Generated ${index + 1}`}
                                    fill
                                    className="object-cover"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
