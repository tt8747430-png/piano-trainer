import { cn } from '@/shared/lib'

export function Glyph({ text, className }: { text: string; className?: string }) {
  return (
    <span
      aria-hidden
      data-glyph={text}
      className={cn('before:content-[attr(data-glyph)]', className)}
    />
  )
}
