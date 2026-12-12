import { ChevronDown } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { InfoTip } from './InfoTip'

export interface Fold {
  readonly open: boolean
  toggle(): void
}

const HEADINGS = { 2: 'h2', 3: 'h3' } as const

export function FoldSection({
  title,
  count,
  mark,
  fold,
  detail,
  info,
  action,
  className,
  headingClassName = 'font-sans text-xl font-bold',
  level = 2,
  children,
}: {
  title: string
  count?: number | undefined
  mark?: string | undefined
  fold?: Fold | undefined
  detail?: ReactNode
  info?: ReactNode
  action?: ReactNode
  className?: string
  headingClassName?: string
  level?: keyof typeof HEADINGS
  children: ReactNode
}) {
  const headingId = useId()
  const bodyId = useId()
  const open = fold?.open ?? true
  const [folded, setFolded] = useState(false)
  const Heading = HEADINGS[level]
  const heading = (
    <Heading
      id={headingId}
      className={cn(
        info || action ? 'min-w-0' : undefined,
        action && 'flex-1',
        headingClassName,
        fold && 'leading-6',
      )}
    >
      {fold ? (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => {
            setFolded(true)
            fold.toggle()
          }}
          className="-my-2.5 flex min-h-11 w-full items-center gap-2 rounded-control py-2.5 text-left"
        >
          {title}
          {count === undefined ? null : (
            <span className="font-sans text-base text-muted-foreground">{count}</span>
          )}
          {mark ? (
            <span className="font-sans text-base text-muted-foreground">· {mark}</span>
          ) : null}
          <ChevronDown
            aria-hidden
            strokeWidth={2.2}
            className={cn(
              'size-4.5 shrink-0 text-foreground/55 transition-transform duration-quick ease-out',
              open ? '' : '-rotate-90',
            )}
          />
        </button>
      ) : (
        <>
          {title}
          {count === undefined ? null : (
            <span className="ml-2 font-sans text-base text-muted-foreground">{count}</span>
          )}
        </>
      )}
    </Heading>
  )
  return (
    <section aria-labelledby={headingId} className={cn('flex flex-col gap-3', className)}>
      {info || action ? (
        <div className="flex items-baseline gap-2">
          {heading}
          {info ? (
            <InfoTip name={title} className="self-center">
              {info}
            </InfoTip>
          ) : null}
          {action}
        </div>
      ) : (
        heading
      )}
      <div
        id={bodyId}
        hidden={!open}
        className={cn(
          'flex flex-col gap-3',
          folded &&
            'transition-[opacity,translate] duration-quick ease-out starting:-translate-y-1 starting:opacity-0 motion-reduce:transition-none',
        )}
      >
        {detail}
        {children}
      </div>
    </section>
  )
}
