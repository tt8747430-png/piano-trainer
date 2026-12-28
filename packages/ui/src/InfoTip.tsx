import { Info } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { Popover, PopoverContent, PopoverTrigger } from './primitives/popover'

const TRIGGER =
  'relative inline-grid size-5 shrink-0 place-items-center rounded-control text-muted-foreground transition-colors duration-quick hover:duration-0 ease-out select-none before:absolute before:-inset-3 before:content-[""] hover:text-foreground data-popup-open:text-foreground'

const SIZES = { text: 'size-4', title: 'size-5' } as const

export function InfoTip({
  name,
  beside = 'text',
  className,
  children,
}: {
  name: string
  beside?: keyof typeof SIZES
  className?: string
  children: ReactNode
}) {
  const { t } = useTranslation('common')
  return (
    <Popover>
      <PopoverTrigger
        render={
          <button
            type="button"
            aria-label={t('infoTip', { name })}
            className={cn(TRIGGER, className)}
          />
        }
      >
        <Info aria-hidden className={SIZES[beside]} />
      </PopoverTrigger>
      <PopoverContent
        aria-label={name}
        className="w-72 max-w-[calc(100vw-2rem)] p-3 text-sm leading-snug text-pretty"
      >
        {children}
      </PopoverContent>
    </Popover>
  )
}
