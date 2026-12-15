import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'

interface PictureTile<V extends string> {
  readonly value: V
  readonly label: string
  readonly picture: ReactNode
  readonly reason?: string | undefined
}

const COLUMNS = {
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4 narrow-phone:grid-cols-2',
} as const

export function PictureTiles<V extends string>({
  label,
  value,
  tiles,
  columns,
  onChange,
}: {
  label: string
  value: V
  tiles: readonly PictureTile<V>[]
  columns: 2 | 3 | 4
  onChange: (value: V) => void
}) {
  return (
    <RadioGroup
      aria-label={label}
      value={value}
      onValueChange={(next) => {
        const tile = tiles.find((each) => each.value === next)
        if (tile && tile.value !== value) onChange(tile.value)
      }}
      className={cn('grid gap-2', COLUMNS[columns])}
    >
      {tiles.map((tile) => (
        <Radio.Root
          key={tile.value}
          value={tile.value}
          disabled={tile.reason !== undefined}
          aria-label={tile.label}
          title={tile.reason}
          className="flex min-h-11 min-w-0 cursor-default flex-col items-center gap-1.5 rounded-control border border-input bg-card px-1.5 py-2.5 text-center text-sm leading-tight font-medium text-pretty text-muted-foreground select-none choice data-disabled:opacity-50"
        >
          {tile.picture}
          <span>{tile.label}</span>
        </Radio.Root>
      ))}
    </RadioGroup>
  )
}
