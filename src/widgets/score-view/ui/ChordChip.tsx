import type { ReactNode } from 'react'
import { cn, useMediaQuery } from '@/shared/lib'
import { RaisedSymbol } from '@/shared/ui'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/primitives/tooltip'

const HOVERS = '(hover: hover) and (pointer: fine)'

export function ChordChip({
  symbol,
  sounding,
  diagram,
  onGo,
}: {
  symbol: string
  sounding: boolean
  diagram: () => ReactNode
  onGo: () => void
}) {
  const hovers = useMediaQuery(HOVERS)
  const chip = (
    <button
      type="button"
      data-sounding={sounding ? '' : undefined}
      onClick={onGo}
      className={cn(
        'pointer-events-auto relative h-[1.3125em] rounded-[0.3125em] px-[0.4375em] text-[0.8125em] leading-none font-bold whitespace-nowrap transition-colors duration-quick hover:duration-0 ease-out before:absolute before:-inset-x-1.5 before:-inset-y-[0.25em]',
        sounding ? 'bg-foreground text-background' : 'bg-muted hover:bg-hairline',
      )}
    >
      <RaisedSymbol symbol={symbol} />
    </button>
  )
  if (!hovers) return chip
  return (
    <Tooltip>
      <TooltipTrigger render={chip} />
      <TooltipContent className="flex-col gap-1 bg-popover p-2 text-popover-foreground shadow-md ring-1 ring-foreground/10">
        {diagram()}
      </TooltipContent>
    </Tooltip>
  )
}
