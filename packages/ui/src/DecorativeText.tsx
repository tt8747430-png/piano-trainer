import type { CSSProperties } from 'react'
import { cn } from './lib/cn'

export function DecorativeText({
  text,
  className,
  style,
}: {
  text: string
  className?: string
  style?: CSSProperties | undefined
}) {
  return (
    <span
      aria-hidden
      data-glyph={text}
      style={style}
      className={cn('before:content-[attr(data-glyph)]', className)}
    />
  )
}
