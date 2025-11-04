'use client'

import React from 'react'
import { cn } from '@/lib/utils'
import { CheckCircle2, Sparkles, ImageIcon, Loader2 } from 'lucide-react'

export interface ProgressStep {
  id: string
  type: 'pending' | 'processing' | 'completed' | 'error'
  title: string
  description?: string
  progress?: number // 0-100
  imagePreview?: string
}

interface ChainOfThoughtProgressProps {
  steps: ProgressStep[]
  className?: string
}

const PROGRESS_MESSAGES = [
  'Analyzing your product image...',
  'Crafting the perfect creative variation...',
  'Applying professional lighting and effects...',
  'Adding compelling visual elements...',
  'Finalizing your Amazon-ready image...',
]

export function ChainOfThoughtProgress({ steps, className }: ChainOfThoughtProgressProps) {
  const activeStep = steps.find((s) => s.type === 'processing')
  const completedSteps = steps.filter((s) => s.type === 'completed')
  const totalSteps = steps.length
  const completedCount = completedSteps.length

  return (
    <div className={cn('space-y-4', className)}>
      {/* Progress Header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            Generating Your Creative Variations
          </h3>
          <span className="text-sm text-zinc-500 dark:text-zinc-400">
            {completedCount} / {totalSteps}
          </span>
        </div>
        <div className="w-full bg-zinc-200 dark:bg-zinc-800 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
            style={{
              width: `${(completedCount / totalSteps) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-3">
        {steps.map((step, index) => (
          <StepItem
            key={step.id}
            step={step}
            index={index}
            isActive={step.type === 'processing'}
          />
        ))}
      </div>

      {/* Active Step Details */}
      {activeStep && (
        <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <div className="flex items-start gap-3">
            <Sparkles className="h-5 w-5 text-blue-600 dark:text-blue-400 animate-pulse" />
            <div className="flex-1 space-y-1">
              <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                {activeStep.title}
              </p>
              {activeStep.description && (
                <p className="text-xs text-blue-700 dark:text-blue-300">
                  {activeStep.description}
                </p>
              )}
              {activeStep.progress !== undefined && (
                <div className="pt-2">
                  <div className="w-full bg-blue-200 dark:bg-blue-900 rounded-full h-1.5">
                    <div
                      className="bg-blue-600 dark:bg-blue-400 h-1.5 rounded-full transition-all duration-300"
                      style={{ width: `${activeStep.progress}%` }}
                    />
                  </div>
                </div>
              )}
              {activeStep.imagePreview && (
                <div className="mt-2 relative w-full max-w-xs h-32 rounded overflow-hidden border border-blue-200 dark:border-blue-800">
                  <img
                    src={activeStep.imagePreview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function StepItem({
  step,
  index,
  isActive,
}: {
  step: ProgressStep
  index: number
  isActive: boolean
}) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 p-3 rounded-lg border transition-all',
        step.type === 'completed' &&
          'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800',
        step.type === 'processing' &&
          'bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800 shadow-sm',
        step.type === 'pending' &&
          'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 opacity-60',
        step.type === 'error' &&
          'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800'
      )}
    >
      <div className="flex-shrink-0 mt-0.5">
        {step.type === 'completed' && (
          <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
        )}
        {step.type === 'processing' && (
          <Loader2 className="h-5 w-5 text-blue-600 dark:text-blue-400 animate-spin" />
        )}
        {step.type === 'pending' && (
          <div className="h-5 w-5 rounded-full border-2 border-zinc-300 dark:border-zinc-700" />
        )}
        {step.type === 'error' && (
          <div className="h-5 w-5 rounded-full bg-red-600 dark:bg-red-400 flex items-center justify-center">
            <span className="text-white text-xs font-bold">!</span>
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
            Variation {index + 1}
          </span>
          {step.type === 'processing' && (
            <Sparkles className="h-3 w-3 text-blue-600 dark:text-blue-400 animate-pulse" />
          )}
        </div>
        <p
          className={cn(
            'text-xs mt-0.5',
            step.type === 'completed' && 'text-green-700 dark:text-green-300',
            step.type === 'processing' && 'text-blue-700 dark:text-blue-300',
            step.type === 'pending' && 'text-zinc-500 dark:text-zinc-400',
            step.type === 'error' && 'text-red-700 dark:text-red-300'
          )}
        >
          {step.title}
        </p>
      </div>
    </div>
  )
}
