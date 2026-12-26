import { useRef, type KeyboardEvent } from 'react'
import { cn } from '@/shared/lib'

export function InlineText({
  value,
  label,
  onCommit,
  max,
  placeholder,
  className,
}: {
  value: string
  label: string
  onCommit: (text: string) => void
  max?: number
  placeholder?: string
  className?: string
}) {
  const field = useRef<HTMLSpanElement>(null)
  const restore = () => {
    if (field.current) field.current.textContent = value
  }
  const commit = () => {
    const typed = (field.current?.textContent ?? '').replace(/\s+/g, ' ').trim()
    const text = max === undefined ? typed : typed.slice(0, max)
    if (text === value) restore()
    else onCommit(text)
  }
  const onKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      event.currentTarget.blur()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      restore()
      event.currentTarget.blur()
    }
  }
  return (
    <span
      ref={field}
      role="textbox"
      aria-label={label}
      data-placeholder={placeholder}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      spellCheck={false}
      onBlur={commit}
      onKeyDown={onKeyDown}
      className={cn(
        'cursor-text rounded-tile outline-none transition-colors duration-quick hover:duration-0 ease-out hover:bg-foreground/5 focus:bg-transparent focus:shadow-[0_0_0_2px_var(--key-down)]',
        placeholder !== undefined &&
          'empty:before:text-muted-foreground/60 empty:before:content-[attr(data-placeholder)]',
        className,
      )}
    >
      {value}
    </span>
  )
}
