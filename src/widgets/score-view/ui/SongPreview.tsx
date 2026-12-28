import type { Tick } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'
import { LAPTOP, useKeyName, useMediaQuery } from '@piano/ui/lib'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { pieceKey, useTempoText, type SharedSong } from '@/entities/piece'
import { audibleHands, schedule } from '@/shared/lib/schedule'
import { usePlayback, usePlayhead } from '@/shared/lib/services'
import { PlayButton, Skeleton } from '@piano/ui'
import { ScoreSkeleton } from '@piano/ui/music'
import { PlayableScore } from './PlayableScore'
import { LINES_VIEW, useSongSheet } from './use-song-sheet'

const READING_SYSTEMS = 3
const READING_SCALE = { phone: 0.62, laptop: 0.92 }

function SongPreviewSkeleton() {
  const laptop = useMediaQuery(LAPTOP)
  return (
    <div aria-hidden className="flex flex-col gap-4">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <Skeleton className="h-4 w-36" />
        <Skeleton shape="control" className="h-11 w-22" />
      </div>
      <div className="flex flex-col gap-8 card px-4 pt-6 pb-8">
        <Skeleton className="mx-auto mt-3 h-7 w-2/5 max-w-60 lg:mt-9" />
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
  const { piece, sheet } = useSongSheet(song)
  const { performance } = sheet
  const [fromTick, setFromTick] = useState<Tick>(0)
  const run = useMemo(
    () => runFrom(performance, piece.tempo, fromTick),
    [performance, piece, fromTick],
  )
  const onsets = useMemo(() => run.cues.map((cue) => cue.at), [run])
  const tempo = useTempoText(piece)
  const keyName = useKeyName()
  const playback = usePlayback<'song'>()
  const playing = playback.playing !== null
  const reached = usePlayhead(playback.handle, onsets)
  const playFrom = (tick: Tick) => {
    setFromTick(tick)
    playback.start('song', runFrom(performance, piece.tempo, tick).sounds)
  }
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
          onPlay={() => (playing ? playback.toggle('song', () => []) : playFrom(0))}
        />
      </div>
      <div className="overflow-hidden card px-4 pt-6 pb-8 text-foreground print:ring-0">
        <PlayableScore
          {...sheet}
          view={LINES_VIEW}
          current={playing ? (run.cues[reached ?? 0]?.beatGroup ?? 0) : 0}
          cursor={playing}
          playing={playing}
          onJump={(group) => playFrom(performance.beatGroups[group]?.tick ?? 0)}
        />
      </div>
    </div>
  )
}

const runFrom = (performance: Performance, tempo: number, fromTick: Tick) =>
  schedule(performance, { tempo, hands: audibleHands('both'), fromTick })
