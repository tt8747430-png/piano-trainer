import { cn } from './lib/cn'
import type { Locale, LocalText } from './lib/locale'

export function LocalizedTextArea({
  label,
  value,
  locale,
  placeholder,
  onChange,
  size = 'text',
}: {
  label: string
  value: LocalText
  locale: Locale
  placeholder: string
  onChange: (text: LocalText) => void
  size?: 'title' | 'heading' | 'text'
}) {
  return (
    <textarea
      aria-label={label}
      autoComplete="off"
      data-1p-ignore
      lang={locale}
      rows={1}
      value={value[locale]}
      placeholder={placeholder}
      aria-invalid={value[locale].trim() === '' || undefined}
      onChange={(event) => onChange({ ...value, [locale]: event.target.value.replace(/\n/g, ' ') })}
      className={cn(
        '-mx-2 -my-1 w-[calc(100%+--spacing(4))] resize-none rounded-control bg-transparent px-2 py-1 caret-primary field-sizing-content pointer-coarse:min-h-11 placeholder:text-muted-foreground not-focus:hover:bg-muted/60',
        size === 'title' && 'subject-title',
        size === 'heading' && 'text-lg font-semibold',
        size === 'text' && 'text-base/normal text-muted-foreground',
      )}
    />
  )
}
