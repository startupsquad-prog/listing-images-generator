'use client'

import React from 'react'
import { cn } from '@/lib/utils'
import { ChainOfThoughtContent } from './chain-of-thought-content'

export interface ChainOfThoughtStep {
  id: string
  type: 'text' | 'image' | 'error' | 'success'
  content?: string
  imageUrl?: string
  timestamp?: Date
}

export interface ChainOfThoughtProps {
  steps: ChainOfThoughtStep[]
  className?: string
}

export function ChainOfThought({ steps, className }: ChainOfThoughtProps) {
  return (
    <div className={cn('space-y-4', className)}>
      {steps.map((step, index) => (
        <ChainOfThoughtStep key={step.id || index} step={step} index={index} totalSteps={steps.length} />
      ))}
    </div>
  )
}

function ChainOfThoughtStep({ step, index, totalSteps }: { step: ChainOfThoughtStep; index: number; totalSteps: number }) {
  return (
    <div className="relative">
      <div className="flex gap-4">
        <div className="flex flex-col items-center">
          <div
            className={cn(
              'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium border-2',
              step.type === 'error' && 'bg-destructive/10 border-destructive text-destructive',
              step.type === 'success' && 'bg-green-500/10 border-green-500 text-green-600',
              step.type === 'image' && 'bg-blue-500/10 border-blue-500 text-blue-600',
              (!step.type || step.type === 'text') && 'bg-zinc-100 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
            )}
          >
            {index + 1}
          </div>
          {index < totalSteps - 1 && (
            <div className="w-0.5 h-full bg-zinc-200 dark:bg-zinc-800 mt-2 min-h-4" />
          )}
        </div>
        <div className="flex-1 pb-6">
          <ChainOfThoughtContent step={step} />
        </div>
      </div>
    </div>
  )
}
