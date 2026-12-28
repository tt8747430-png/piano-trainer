import { use, useId, type ComponentProps } from 'react'
import { CHOSEN } from './button-look'
import { cn } from './lib/cn'
import { Button } from './primitives/button'
import { Tooltip, TooltipContent, TooltipTrigger } from './primitives/tooltip'
import { ToolsPaused } from './tools-paused'

const SIZES = {
  bar: "size-11 px-0 text-2xl leading-none font-normal [&_svg:not([class*='size-'])]:size-5.5",
  words:
    "h-11 w-auto shrink-0 gap-1.5 px-2.5 text-sm font-semibold [&_svg:not([class*='size-'])]:size-4.5",
  palette:
    "h-12 min-w-0 px-1 text-2xl leading-none font-normal landscape-phone:h-11 [&_svg:not([class*='size-'])]:size-5",
} as const

const NAME =
  'flex min-w-0 flex-1 flex-col justify-self-start text-left font-sans text-sm/tight font-normal text-pretty wrap-break-word hyphens-auto whitespace-normal not-italic'

export function ToolButton({
  label,
  tip = label,
  description,
  pressed,
  tipSide = 'top',
  disabled,
  reason,
  wording = 'hidden',
  size = 'bar',
  keepsSelection = false,
  className,
  onClick,
  onMouseDown,
  children,
  ...props
}: {
  label: string
  tip?: string
  description?: string | undefined
  pressed?: boolean | undefined
  tipSide?: 'top' | 'bottom' | 'right'
  reason?: string | undefined
  wording?: 'hidden' | 'name' | 'reason' | undefined
  size?: keyof typeof SIZES
  keepsSelection?: boolean
} & Omit<
  ComponentProps<typeof Button>,
  'variant' | 'size' | 'aria-label' | 'aria-pressed' | 'render' | 'nativeButton' | 'title'
>) {
  const id = useId()
  const paused = use(ToolsPaused)
  const off = Boolean(disabled) || reason !== undefined || paused !== null
  const why = reason ?? paused ?? undefined
  const about = off && why ? why : description
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            aria-pressed={pressed}
            aria-describedby={about ? `${id}-about` : undefined}
            aria-disabled={off || undefined}
            onMouseDown={(event) => {
              if (keepsSelection) event.preventDefault()
              onMouseDown?.(event)
            }}
            onClick={off ? (event) => event.preventDefault() : onClick}
            className={cn(
              'relative aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground/40 aria-disabled:hover:bg-transparent aria-disabled:active:bg-transparent',
              SIZES[size],
              pressed && CHOSEN,
              className,
            )}
            {...props}
          />
        }
      >
        <span aria-hidden className="contents">
          {children}
        </span>
        <span data-slot="tool-name" className={wording === 'hidden' ? 'sr-only' : NAME}>
          {label}
          {wording === 'reason' && off && why ? (
            <span aria-hidden className="text-xs/tight text-muted-foreground">
              {why}
            </span>
          ) : null}
        </span>
        {about ? (
          <span id={`${id}-about`} hidden>
            {about}
          </span>
        ) : null}
      </TooltipTrigger>
      <TooltipContent side={tipSide}>
        {off && why ? `${label}: ${why}` : (description ?? tip)}
      </TooltipContent>
    </Tooltip>
  )
}
