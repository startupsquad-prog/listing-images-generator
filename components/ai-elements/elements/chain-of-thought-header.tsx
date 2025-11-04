'use client'

import React from 'react'
import { cn } from '@/lib/utils'

interface ChainOfThoughtHeaderProps {
  title: string
  description?: string
  className?: string
}

export function ChainOfThoughtHeader({ title, description, className }: ChainOfThoughtHeaderProps) {
  return (
    <div className={cn('space-y-1 mb-6', className)}>
      <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">{title}</h3>
      {description && (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">{description}</p>
      )}
    </div>
  )
}
