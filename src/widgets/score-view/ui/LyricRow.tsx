import { useTranslation } from 'react-i18next'
import type { DiagramChord } from '@/features/playback'
import { cn } from '@piano/ui/lib'
import type { Performance } from '@/shared/lib/arrangement'
import { printedBarNumber, opensOnPickup, type Tick } from '@/shared/lib/music'
import { ChordDiagram } from './ChordDiagram'
import type { ShownLine } from '../model/repeated-lines'
import { RaisedSymbol } from '@/shared/ui'
import { ChordChip } from './ChordChip'
import { LineSegments } from './LineSegments'
import { LYRIC_LINE_HOOK } from '../model/dom-hooks'

export function LyricRow({
  line,
  index,
  performance,
  playing,
  sounding,
  looped,
  diagramOf,
  onGo,
}: {
  line: ShownLine
  index: number
  performance: Performance
  playing: boolean
  sounding: number | null
  looped: boolean
  diagramOf: (chord: number) => DiagramChord | null
  onGo: (at: Tick) => void
}) {
  const { t } = useTranslation('player')
  const pickup = opensOnPickup(performance.bars, performance.meter)
  const first = line.bars[0] ?? 0
  const last = line.bars.at(-1) ?? first
  return (
    <div
      data-song-text
      {...LYRIC_LINE_HOOK.on(index)}
      data-looped={looped ? '' : undefined}
      className={cn(
        'relative -mx-2 rounded-control px-2 py-1 transition-colors duration-quick hover:duration-0 ease-out',
        looped && 'bg-paint-yellow',
        playing && 'font-bold',
      )}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label={
          first === last
            ? t('line.one', { n: printedBarNumber([], first, pickup) })
            : t('line.many', {
                first: printedBarNumber([], first, pickup),
                last: printedBarNumber([], last, pickup),
              })
        }
        aria-current={playing ? 'step' : undefined}
        onClick={() => onGo(line.from)}
        className="absolute inset-0 cursor-pointer rounded-control"
      />
      <LineSegments
        line={line}
        slot="h-[1.4375em] pb-[0.125em]"
        className="pointer-events-none"
        chord={(chord, segment) => (
          <ChordChip
            symbol={performance.chords[chord]?.symbol ?? ''}
            sounding={segment === sounding}
            diagram={() => {
              const drawn = diagramOf(chord)
              return drawn ? (
                <>
                  <ChordDiagram chord={drawn} className="h-14 w-auto" />
                  <span aria-hidden className="font-display text-base leading-tight font-semibold">
                    <RaisedSymbol symbol={drawn.symbol} />
                  </span>
                </>
              ) : null
            }}
            onGo={() => onGo(performance.chords[chord]?.startTick ?? line.from)}
          />
        )}
        end={
          line.times > 1 ? (
            <span className="text-[0.875em] font-semibold text-muted-foreground tabular-nums">
              <span aria-hidden>{t('line.times', { n: line.times })}</span>
              <span className="sr-only">{t('line.played', { count: line.times })}</span>
            </span>
          ) : null
        }
      />
    </div>
  )
}
