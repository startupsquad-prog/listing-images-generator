'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { PromptDialog } from '@/components/prompt-dialog'

import { createSupabaseClient } from '@/lib/supabase/client'
import { Settings, Loader2, Save } from 'lucide-react'
// Toast will be implemented with a simple notification

interface Prompt {
  id: string
  prompt_number: number
  title: string
  prompt: string
  description: string | null
  is_active: boolean
}

export function Topbar() {
  const [prompts, setPrompts] = useState<Prompt[]>([])
  const [loading, setLoading] = useState(true)
  const [editingPrompt, setEditingPrompt] = useState<Prompt | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const supabase = createSupabaseClient()

  useEffect(() => {
    fetchPrompts()
  }, [])

  const fetchPrompts = async () => {
    try {
      const { data, error } = await supabase
        .from('prompts')
        .select('*')
        .order('prompt_number', { ascending: true })

      if (error) {
        const errorInfo = {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code,
        }
        console.error('Supabase error details:', errorInfo)
        // Throw a more descriptive error
        throw new Error(`Failed to fetch prompts: ${error.message || 'Unknown error'}. Code: ${error.code || 'N/A'}`)
      }
      setPrompts(data || [])
    } catch (error) {
      console.error('Error fetching prompts:', error)
      // Log full error details
      if (error instanceof Error) {
        console.error('Error details:', {
          message: error.message,
          stack: error.stack,
          name: error.name,
        })
        // Only show alert in development or if it's a clear user-facing error
        if (process.env.NODE_ENV === 'development') {
          alert(`Failed to load prompts: ${error.message}`)
        }
      } else {
        console.error('Unknown error type:', typeof error, error)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleEditPrompt = (prompt: Prompt) => {
    setEditingPrompt(prompt)
    setDialogOpen(true)
  }

  const handlePromptSaved = () => {
    fetchPrompts()
  }

  return (
    <div className="border-b bg-white dark:bg-zinc-900 px-6 py-4">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            Image Creative Generator
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            Generate Amazon-compliant product image creatives
          </p>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon">
              <Settings className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel>Manage Prompts</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {loading ? (
              <DropdownMenuItem disabled>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading prompts...
              </DropdownMenuItem>
            ) : (
                            prompts.map((prompt) => (
                <DropdownMenuItem
                  key={prompt.id}
                  onSelect={(e) => {
                    e.preventDefault()
                    handleEditPrompt(prompt)
                  }}
                >
                  <div className="flex flex-col">
                    <span className="font-medium">Prompt {prompt.prompt_number}</span>
                    <span className="text-xs text-zinc-500">{prompt.title}</span>
                  </div>
                </DropdownMenuItem>
              ))
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <PromptDialog
          prompt={editingPrompt}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          onSaved={handlePromptSaved}
        />
      </div>
    </div>
  )
}
