import type { ReactNode } from 'react'
import type { Locale, LocalText } from '@/shared/i18n'
import { cn } from '@/shared/lib'

export function DocText({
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
        'w-full resize-none bg-transparent caret-primary outline-none field-sizing-content placeholder:text-muted-foreground',
        size === 'title' && 'font-display text-3xl font-semibold text-balance sm:text-4xl',
        size === 'heading' && 'font-display text-2xl text-balance',
        size === 'text' && 'text-lg leading-relaxed text-muted-foreground',
        className,
      )}
    />
  )
}

export function Properties({ label, children }: { label: string; children: ReactNode }) {
  return (
    <dl aria-label={label} className="flex flex-col border-y border-border py-2">
      {children}
    </dl>
  )
}

export function PropertyRow({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="grid min-h-12 grid-cols-[minmax(6rem,10rem)_minmax(0,1fr)] items-center gap-3">
      <dt className="text-sm text-muted-foreground">{name}</dt>
      <dd className="flex min-w-0 justify-end [&_[data-slot=select-trigger]]:border-transparent [&_[data-slot=select-trigger]]:bg-transparent [&_[data-slot=select-trigger]]:shadow-none [&_[data-slot=select-trigger]]:hover:bg-muted">
        {children}
      </dd>
    </div>
  )
}
