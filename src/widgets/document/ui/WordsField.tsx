import { use, useState } from 'react'
import { Textarea } from '@piano/ui/primitives/textarea'
import { DocLocale } from './doc-locale'

export function WordsField({
  label,
  value,
  placeholder,
  needed = false,
  onChange,
  className,
}: {
  label: string
  value: string
  placeholder?: string | undefined
  needed?: boolean
  onChange: (words: string) => void
  className?: string
}) {
  const locale = use(DocLocale)
  const [typed, setTyped] = useState({ words: value, given: value })
  const [left, setLeft] = useState(false)
  if (typed.given !== value) setTyped({ words: value, given: value })
  const { words } = typed
  return (
    <Textarea
      aria-label={label}
      lang={locale}
      rows={1}
      value={words}
      placeholder={placeholder}
      aria-invalid={(needed && left && words.trim() === '') || undefined}
      onBlur={() => setLeft(true)}
      className={className}
      onKeyDown={(event) => {
        if (event.key === 'Enter') event.preventDefault()
      }}
      onChange={(event) => {
        const next = event.target.value.replace(/\n/g, ' ')
        setTyped({ ...typed, words: next })
        onChange(next)
      }}
    />
  )
}
