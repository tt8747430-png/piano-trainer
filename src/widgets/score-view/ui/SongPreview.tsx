import { Play, Square } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { catalogPatterns } from '@/entities/pattern'
import {
  pieceKey,
  useSheetHeadings,
  useTempoText,
  type ChartPiece,
  type SharedSong,
  arrangePiece,
  ownChoice,
} from '@/entities/piece'
import { useKeyName } from '@/shared/i18n'
import { ChordChart } from './ChordChart'
import type { SheetViewChoice } from './SheetMusic'
import { WrittenMusic } from './WrittenMusic'
import { useChartPlayback } from '../model/use-chart-playback'
import { WHOLE_SONG } from '../model/use-chart-playback'

const LINES: SheetViewChoice = { layout: 'lines', chordSymbols: false, lyrics: true, hidden: [] }

export function SongPreview({ song }: { song: SharedSong }) {
  const { t } = useTranslation('songs')
  const piece = useMemo<ChartPiece>(
    () => ({ id: 'shared', kind: 'song', title: song.title, ...song.music }),
    [song],
  )
  const performance = useMemo(() => arrangePiece(piece, ownChoice(piece), catalogPatterns), [piece])
  const headings = useSheetHeadings(piece)
  const tempo = useTempoText(piece)
  const keyName = useKeyName()
  const { playing, toggleBar, toggleAll } = useChartPlayback(performance, piece.tempo)
  const whole = playing === WHOLE_SONG
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <span className="text-subhead text-muted-foreground tabular-nums">
          {keyName(pieceKey(piece))} · {piece.meter} · {tempo}
        </span>
        <button
          type="button"
          aria-pressed={whole}
          onClick={toggleAll}
          className="flex h-11 shrink-0 items-center gap-2 rounded-pill bg-muted pr-[1.125rem] pl-3.5 text-subhead font-bold transition-colors duration-quick hover:duration-0 ease-out hover:bg-accent"
        >
          {whole ? (
            <Square aria-hidden className="size-3 fill-current" />
          ) : (
            <Play aria-hidden className="size-3 fill-current" />
          )}
          {whole ? t('public.stop') : t('public.play')}
        </button>
      </div>
      {performance.chords.length > 0 ? (
        <ChordChart
          performance={performance}
          headings={headings}
          playing={whole ? null : playing}
          onBar={toggleBar}
        />
      ) : (
        <WrittenMusic view={LINES} title={song.title} music={song.music} />
      )}
    </div>
  )
}
