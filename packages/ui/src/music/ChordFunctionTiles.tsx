import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn'
import { printedSymbol, type RoleOf } from '@piano/music'
import { DecorativeText } from '../DecorativeText'
import { PAINT } from '../paint'
import { PlayButton } from '../PlayButton'
import { ROLE_PAINT } from './role-paint'

export interface FunctionChord {
  readonly numeral?: string | undefined
  readonly chord?: string | undefined
  readonly role: RoleOf
  readonly label?: string | undefined
  readonly move?: string | undefined
}

function PlayedTile({
  chord: { numeral, chord, role, label, move },
  sounding,
  chosen,
  onPlay,
}: {
  chord: FunctionChord
  sounding: boolean
  chosen: boolean
  onPlay: () => void
}) {
  const paint = PAINT[ROLE_PAINT[role.role]]
  return (
    <li
      aria-current={chosen ? 'true' : undefined}
      className="flex min-w-0 flex-col items-center gap-2"
    >
      <PlayButton
        label={label ?? numeral ?? chord ?? ''}
        playing={sounding}
        onPlay={onPlay}
        className={cn(
          'h-24 w-full gap-1 rounded-card px-1 lg:h-30',
          !sounding && [paint.onFull, paint.full, 'reacts'],
          chosen && !sounding && 'ring-2 ring-chosen-edge ring-offset-2 ring-offset-background',
        )}
        tile={
          <>
            {numeral ? (
              <span className="max-w-full truncate text-2xl lg:text-4xl">
                {printedSymbol(numeral)}
              </span>
            ) : null}
            {chord ? (
              <span className="max-w-full truncate text-sm/tight font-semibold">
                {printedSymbol(chord)}
              </span>
            ) : null}
          </>
        }
      />
      <span className="min-h-4 max-w-full text-center text-xs text-balance leading-tight text-muted-foreground">
        {move}
      </span>
    </li>
  )
}

function StillTiles({ label, chords }: { label: string; chords: readonly FunctionChord[] }) {
  return (
    <span role="img" aria-label={label} className="flex flex-wrap gap-1">
      {chords.map(({ numeral, chord, role }, at) => (
        <DecorativeText
          key={at}
          text={printedSymbol(numeral ?? chord ?? '')}
          className={cn(
            'grid h-7 min-w-8 place-items-center rounded-control px-2 text-sm font-semibold',
            PAINT[ROLE_PAINT[role.role]].full,
            PAINT[ROLE_PAINT[role.role]].onFull,
          )}
        />
      ))}
    </span>
  )
}

export function ChordFunctionTiles({
  label,
  chords,
  sounding = null,
  chosen = null,
  onPlay,
  legend = false,
}: {
  label: string
  chords: readonly FunctionChord[]
  sounding?: number | null
  chosen?: number | null
  onPlay?: (place: number) => void
  legend?: boolean
}) {
  const tiles = onPlay ? (
    <ol aria-label={label} className="grid grid-cols-4 gap-x-2 gap-y-3">
      {chords.map((chord, place) => (
        <PlayedTile
          key={place}
          chord={chord}
          sounding={place === sounding}
          chosen={place === chosen}
          onPlay={() => onPlay(place)}
        />
      ))}
    </ol>
  ) : (
    <StillTiles label={label} chords={chords} />
  )
  if (!legend) return tiles
  return (
    <div className="flex flex-col gap-4">
      {tiles}
      <ChordFunctionLegend />
    </div>
  )
}

function ChordFunctionLegend() {
  const { t } = useTranslation('music')
  return (
    <div className="flex flex-wrap items-center gap-y-1 text-sm leading-tight text-muted-foreground">
      <span className="flex flex-wrap items-center gap-x-4">
        {(['home', 'away', 'tension'] as const).map((role) => (
          <span key={role} className="flex items-center gap-2">
            <span
              aria-hidden
              className={cn(
                'size-2.5 shrink-0 rounded-full ring-1 ring-border',
                PAINT[ROLE_PAINT[role]].full,
              )}
            />
            {t(`harmony.role.${role}`)}
          </span>
        ))}
      </span>
    </div>
  )
}
