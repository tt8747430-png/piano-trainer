import { cn } from './lib/cn'
import type { Locale, LocalText } from './lib/locale'

export function LocalizedTextArea({
  label,
  value,
  locale,
  placeholder,
  onChange,
  size = 'text',
  className,
}: {
  label: string
  value: LocalText
  locale: Locale
  placeholder: string
  onChange: (text: LocalText) => void
  size?: 'title' | 'heading' | 'text'
  className?: string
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
        'w-full resize-none rounded-inner bg-transparent caret-primary field-sizing-content pointer-coarse:min-h-11 placeholder:text-muted-foreground',
        size === 'title' && 'text-3xl font-semibold text-balance sm:text-4xl',
        size === 'heading' && 'text-2xl text-balance',
        size === 'text' && 'text-lg leading-relaxed text-muted-foreground',
        className,
      )}
    />
  )
}
