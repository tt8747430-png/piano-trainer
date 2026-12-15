import { useId, type ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { InfoTip } from './InfoTip'
import { HEADED_SECTION } from './SectionHead'

export function SettingsGroup({
  title,
  info,
  footnote,
  flush = false,
  bare = false,
  heading = false,
  danger = false,
  children,
  className,
}: {
  title?: string
  info?: ReactNode
  footnote?: ReactNode
  flush?: boolean
  bare?: boolean
  heading?: boolean
  danger?: boolean
  children: ReactNode
  className?: string
}) {
  const id = useId()
  return (
    <section
      aria-labelledby={title ? id : undefined}
      data-slot="settings-group"
      data-group={danger ? 'danger' : undefined}
      className={cn(heading ? HEADED_SECTION : 'flex flex-col gap-2', className)}
    >
      {title ? (
        <div
          data-slot="settings-head"
          className={cn('flex items-center gap-1', !heading && 'px-4', info && 'min-h-7')}
        >
          <h2
            id={id}
            data-slot="settings-heading"
            className={heading ? 'font-sans text-xl leading-6 font-bold' : 'caps'}
          >
            {title}
          </h2>
          {info ? (
            <InfoTip name={title} className="ms-auto">
              {info}
            </InfoTip>
          ) : null}
        </div>
      ) : null}
      {bare ? (
        <div className="flex flex-col gap-3">{children}</div>
      ) : (
        <div
          data-slot="settings-card"
          className={cn(
            'flex flex-col card',
            flush
              ? 'overflow-hidden has-focus-visible:overflow-visible rows-hairline [&>[data-slot=switch-row]]:ps-4 [&>[data-slot=switch-row]]:pe-3 [&>*]:rounded-none [&>*:first-child]:rounded-t-card [&>*:last-child]:rounded-b-card'
              : 'gap-3 px-5 py-4',
          )}
        >
          {children}
        </div>
      )}
      {footnote ? (
        <p data-slot="settings-foot" className="px-4 text-sm text-muted-foreground">
          {footnote}
        </p>
      ) : null}
    </section>
  )
}
