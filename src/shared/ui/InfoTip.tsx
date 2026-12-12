import { Info } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'
import { Popover, PopoverContent, PopoverTrigger } from './primitives/popover'

const BAR_TRIGGER =
  'glass inline-grid size-11 shrink-0 place-items-center rounded-pill text-foreground select-none hover:brightness-97 data-popup-open:brightness-97 [&_svg]:size-5.5'

const TRIGGER =
  'relative inline-grid size-5 shrink-0 place-items-center rounded-pill text-muted-foreground transition-colors duration-quick hover:duration-0 ease-out select-none before:absolute before:-inset-3 before:content-[""] hover:text-foreground data-popup-open:text-foreground [&_svg]:size-4'

export function InfoTip({
  name,
  bar = false,
  className,
  children,
}: {
  name: string
  bar?: boolean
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
            className={cn(bar ? BAR_TRIGGER : TRIGGER, className)}
          />
        }
      >
        <Info aria-hidden />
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
