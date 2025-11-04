'use client'

import React from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'

interface ChainOfThoughtImageProps {
  url: string
  alt?: string
  className?: string
}

export function ChainOfThoughtImage({ url, alt = 'Generated image', className }: ChainOfThoughtImageProps) {
  return (
    <div className={cn('relative w-full max-w-md h-48 rounded-lg overflow-hidden border', className)}>
      <Image
        src={url}
        alt={alt}
        fill
        className="object-cover"
        unoptimized
      />
    </div>
  )
}
