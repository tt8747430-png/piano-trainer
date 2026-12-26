import { use, useId, type ComponentProps } from 'react'
import { cn } from '@/shared/lib'
import { Button } from './primitives/button'
import { Tooltip, TooltipContent, TooltipTrigger } from './primitives/tooltip'
import { KeysWait } from './keys-wait'

export function ToolKey({
  label,
  tip = label,
  description,
  pressed,
  tipSide = 'top',
  disabled,
  reason,
  written,
  className,
  onClick,
  children,
  ...props
}: {
  label: string
  tip?: string
  description?: string | undefined
  pressed?: boolean
  tipSide?: 'top' | 'bottom' | 'right'
  reason?: string | undefined
  written?: 'name' | 'reason' | undefined
} & Omit<
  ComponentProps<typeof Button>,
  'variant' | 'size' | 'aria-label' | 'aria-pressed' | 'render' | 'nativeButton' | 'title'
>) {
  const id = useId()
  const wait = use(KeysWait)
  const off = Boolean(disabled) || wait !== null
  const why = reason ?? wait ?? undefined
  const about = description ? `${id}-about` : undefined
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="outline"
            aria-pressed={pressed}
            aria-describedby={about}
            aria-disabled={off || undefined}
            onClick={off ? (event) => event.preventDefault() : onClick}
            className={cn(
              'relative h-12 min-w-0 rounded-control landscape-phone:h-11 px-1 text-2xl leading-none font-normal duration-quick ease-out hover:bg-muted aria-pressed:bg-chosen aria-pressed:text-foreground aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground/40 aria-disabled:hover:bg-transparent [&_svg:not([class*=size-])]:size-5',
              className,
            )}
            {...props}
          />
        }
      >
        <span aria-hidden className="contents">
          {children}
        </span>
        <span
          data-slot="tool-name"
          className={
            written
              ? 'flex min-w-0 flex-1 flex-col text-left font-sans text-sm/tight font-normal text-pretty wrap-break-word hyphens-auto whitespace-normal not-italic'
              : 'sr-only'
          }
        >
          {label}
          {written === 'reason' && off && why ? (
            <span aria-hidden className="text-xs/tight text-muted-foreground">
              {why}
            </span>
          ) : null}
        </span>
        {description ? (
          <span id={about} hidden>
            {description}
          </span>
        ) : null}
      </TooltipTrigger>
      <TooltipContent side={tipSide}>
        {off && why ? `${label}: ${why}` : (description ?? tip)}
      </TooltipContent>
    </Tooltip>
  )
}
