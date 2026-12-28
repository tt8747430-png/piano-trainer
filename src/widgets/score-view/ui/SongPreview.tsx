import { useKeyName } from '@piano/ui/lib'
import { Play, Square } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { catalogPatterns } from '@/entities/pattern'
import {
  arrangePiece,
  ownChoice,
  pieceKey,
  useTempoText,
  type ChartPiece,
  type SharedSong,
} from '@/entities/piece'
import { audibleHands, schedule } from '@/shared/lib/schedule'
import { usePlayback, usePlayhead } from '@/shared/lib/services'
import { Button } from '@piano/ui/primitives/button'
import { WrittenMusic } from './WrittenMusic'

export function SongPreview({ song }: { song: SharedSong }) {
  const { t } = useTranslation('songs')
  const piece = useMemo<ChartPiece>(
    () => ({ id: 'shared', kind: 'song', title: song.title, ...song.music }),
    [song],
  )
  const { sounds, cues, onsets } = useMemo(() => {
    const performance = arrangePiece(piece, { ...ownChoice(piece), tune: true }, catalogPatterns)
    const run = schedule(performance, { tempo: piece.tempo, hands: audibleHands('both') })
    return { sounds: run.sounds, cues: run.cues, onsets: run.cues.map((cue) => cue.at) }
  }, [piece])
  const tempo = useTempoText(piece)
  const keyName = useKeyName()
  const playback = usePlayback<'song'>()
  const playing = playback.playing !== null
  const reached = usePlayhead(playback.handle, onsets)
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <span className="text-subhead text-muted-foreground tabular-nums">
          {keyName(pieceKey(piece))} · {piece.meter} · {tempo}
        </span>
        <Button
          variant="quiet"
          aria-pressed={playing}
          className="shrink-0 rounded-control"
          onClick={() => playback.toggle('song', () => sounds)}
        >
          {playing ? (
            <Square aria-hidden className="size-3 fill-current" />
          ) : (
            <Play aria-hidden className="size-3 fill-current" />
          )}
          {playing ? t('public.stop') : t('public.play')}
        </Button>
      </div>
      <WrittenMusic
        title={song.title}
        piece={piece}
        playing={playing ? (cues[reached ?? 0]?.beatGroup ?? 0) : null}
      />
    </div>
  )
}
