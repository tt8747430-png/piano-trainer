import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { InfoTip } from './InfoTip'

export function MenuSection({
  title,
  info,
  inset = false,
  className,
  children,
}: {
  title: string
  info?: ReactNode
  inset?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <section aria-label={title} className={cn('flex flex-col gap-2', className)}>
      <div className={cn('flex items-center gap-1.5', inset && 'px-1')}>
        <h2 className="font-sans text-sm font-semibold text-muted-foreground">{title}</h2>
        {info ? <InfoTip name={title}>{info}</InfoTip> : null}
      </div>
      {children}
    </section>
  )
}
