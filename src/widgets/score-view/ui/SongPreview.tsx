import { LAPTOP, useKeyName, useMediaQuery } from '@piano/ui/lib'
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
import { PlayButton, Skeleton } from '@piano/ui'
import { ScoreSkeleton } from '@piano/ui/music'
import { WrittenMusic } from './WrittenMusic'

const READING_SYSTEMS = 3
const READING_SCALE = { phone: 0.62, laptop: 0.92 }

function SongPreviewSkeleton() {
  const laptop = useMediaQuery(LAPTOP)
  return (
    <div aria-hidden className="flex flex-col gap-4">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <Skeleton className="h-4 w-36 rounded-full" />
        <Skeleton className="h-11 w-22 rounded-control" />
      </div>
      <div className="flex flex-col gap-8 card px-4 pt-6 pb-8">
        <Skeleton className="mx-auto mt-3 h-7 w-2/5 max-w-60 lg:mt-9 rounded-full" />
        {Array.from({ length: READING_SYSTEMS }, (_, at) => (
          <ScoreSkeleton
            key={at}
            systems={1}
            staves={2}
            scale={READING_SCALE[laptop ? 'laptop' : 'phone']}
          />
        ))}
      </div>
    </div>
  )
}

export function SongPreview({ song }: { song: SharedSong | undefined }) {
  return song ? <ReadSong song={song} /> : <SongPreviewSkeleton />
}

function ReadSong({ song }: { song: SharedSong }) {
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
        <span className="text-sm text-muted-foreground tabular-nums">
          {keyName(pieceKey(piece))} · {piece.meter} · {tempo}
        </span>
        <PlayButton
          labelled
          label={t('public.play')}
          playing={playing}
          onPlay={() => playback.toggle('song', () => sounds)}
        />
      </div>
      <WrittenMusic
        title={song.title}
        piece={piece}
        playing={playing ? (cues[reached ?? 0]?.beatGroup ?? 0) : null}
      />
    </div>
  )
}
