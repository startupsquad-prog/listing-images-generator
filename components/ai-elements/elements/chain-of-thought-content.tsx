'use client'

import React from 'react'
import { ChainOfThoughtStep } from './chain-of-thought'
import { ChainOfThoughtImage } from './chain-of-thought-image'
import { cn } from '@/lib/utils'
import { AlertCircle, CheckCircle2, Loader2, ImageIcon } from 'lucide-react'

interface ChainOfThoughtContentProps {
  step: ChainOfThoughtStep
}

export function ChainOfThoughtContent({ step }: ChainOfThoughtContentProps) {
  return (
    <div
      className={cn(
        'rounded-lg border p-4',
        step.type === 'error' && 'border-destructive bg-destructive/5',
        step.type === 'success' && 'border-green-500/50 bg-green-50 dark:bg-green-950/20',
        step.type === 'image' && 'border-blue-500/50 bg-blue-50 dark:bg-blue-950/20',
        (!step.type || step.type === 'text') && 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950'
      )}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5">
          {step.type === 'error' && <AlertCircle className="h-5 w-5 text-destructive" />}
          {step.type === 'success' && <CheckCircle2 className="h-5 w-5 text-green-600" />}
          {step.type === 'image' && <ImageIcon className="h-5 w-5 text-blue-600" />}
          {(!step.type || step.type === 'text') && <Loader2 className="h-5 w-5 text-zinc-400 animate-spin" />}
        </div>
        <div className="flex-1 space-y-2">
          {step.content && (
            <div
              className={cn(
                'text-sm whitespace-pre-wrap break-words',
                step.type === 'error' && 'text-destructive',
                step.type === 'success' && 'text-green-700 dark:text-green-400',
                (!step.type || step.type === 'text') && 'text-zinc-700 dark:text-zinc-300'
              )}
            >
              {step.content}
            </div>
          )}
          {step.imageUrl && <ChainOfThoughtImage url={step.imageUrl} />}
          {step.timestamp && (
            <div className="text-xs text-zinc-500 dark:text-zinc-400">
              {step.timestamp.toLocaleTimeString()}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
