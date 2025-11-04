'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { createSupabaseClient } from '@/lib/supabase/client'
import { Loader2, Save } from 'lucide-react'

interface Prompt {
  id: string
  prompt_number: number
  title: string
  prompt: string
  description: string | null
  is_active: boolean
}

interface PromptDialogProps {
  prompt: Prompt | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved: () => void
}

export function PromptDialog({ prompt, open, onOpenChange, onSaved }: PromptDialogProps) {
  const [editTitle, setEditTitle] = useState('')
  const [editPrompt, setEditPrompt] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [saving, setSaving] = useState(false)
  const supabase = createSupabaseClient()

  useEffect(() => {
    if (prompt) {
      setEditTitle(prompt.title)
      setEditPrompt(prompt.prompt)
      setEditDescription(prompt.description || '')
    }
  }, [prompt])

  const handleSavePrompt = async () => {
    if (!prompt) return

    setSaving(true)
    try {
      const { error } = await supabase
        .from('prompts')
        .update({
          title: editTitle,
          prompt: editPrompt,
          description: editDescription || null,
        })
        .eq('id', prompt.id)

      if (error) throw error

      onSaved()
      onOpenChange(false)
      alert('Prompt updated successfully!')
    } catch (error) {
      console.error('Error saving prompt:', error)
      alert('Failed to save prompt. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (!prompt) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Prompt {prompt.prompt_number}</DialogTitle>
          <DialogDescription>
            Modify the prompt for image generation variant {prompt.prompt_number}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="Enter prompt title"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Input
              id="description"
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder="Brief description of this prompt"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="prompt">Prompt</Label>
            <Textarea
              id="prompt"
              value={editPrompt}
              onChange={(e) => setEditPrompt(e.target.value)}
              placeholder="Enter the generation prompt"
              className="min-h-[200px] font-mono text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button onClick={handleSavePrompt} disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
