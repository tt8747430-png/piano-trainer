import type { Tick } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'
import { LAPTOP, useKeyName, useMediaQuery, type SheetLayout } from '@piano/ui/lib'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { catalogPatterns } from '@/entities/pattern'
import {
  arrangePiece,
  ownChoice,
  pieceKey,
  useSaidHeader,
  useSheetHeadings,
  useStaffNames,
  useTempoText,
  type ChartPiece,
  type SharedSong,
} from '@/entities/piece'
import { audibleHands, schedule } from '@/shared/lib/schedule'
import { usePlayback, usePlayhead } from '@/shared/lib/services'
import { PlayButton, Skeleton } from '@piano/ui'
import { ScoreSkeleton } from '@piano/ui/music'
import { PlayableScore, type SheetViewChoice } from './PlayableScore'
import { useLaidOut } from './use-laid-out'

const OPENING_BARS = 10
const OPENING_SYSTEMS = { phone: 1, laptop: 2 } as const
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

type SongPreviewProps =
  | { readonly song: SharedSong | undefined; readonly shows?: 'song' }
  | { readonly song: SharedSong; readonly shows: 'opening' }
  | { readonly song: SharedSong; readonly shows: 'page'; readonly washed: readonly number[] }

export function SongPreview(props: SongPreviewProps) {
  const { song } = props
  if (!song) return <SongPreviewSkeleton />
  if (props.shows === 'page')
    return (
      <div className="size-full">
        <Sheet song={song} layout="page" washed={props.washed} />
      </div>
    )
  if (props.shows === 'opening') return <Opening song={song} />
  return <ReadSong song={song} />
}

const chartOf = ({ title, music }: SharedSong): ChartPiece => ({
  id: 'preview',
  kind: 'song',
  ...music,
  title,
})

const viewIn = (layout: SheetLayout): SheetViewChoice => ({
  layout,
  chordSymbols: true,
  lyrics: true,
  hidden: [],
})

const VIEWS = { lines: viewIn('lines'), page: viewIn('page') } as const
const STILL = () => undefined

function Sheet({
  song,
  layout = 'lines',
  bars,
  systems,
  washed,
  playing = null,
  onJump = STILL,
}: {
  song: SharedSong
  layout?: keyof typeof VIEWS
  bars?: number
  systems?: number
  washed?: readonly number[]
  playing?: number | null
  onJump?: (beatGroup: number) => void
}) {
  const piece = useMemo(() => chartOf(song), [song])
  const staffNames = useStaffNames(piece.staves ?? [])
  const performance = useMemo(
    () =>
      arrangePiece(
        piece,
        { ...ownChoice(piece), tune: true },
        catalogPatterns,
        bars === undefined ? {} : { firstBars: bars },
      ),
    [piece, bars],
  )
  const { format, laidOut } = useLaidOut(piece, 'score')
  const headings = useSheetHeadings(piece)
  const credits = useSaidHeader(piece.header)
  return (
    <PlayableScore
      view={VIEWS[layout]}
      title={song.title}
      credits={credits}
      layout={format}
      laidOut={laidOut}
      piano={!piece.leadSheet}
      staffNames={staffNames}
      performance={performance}
      headings={headings}
      current={playing ?? 0}
      cursor={playing !== null}
      playing={playing !== null}
      fingers={false}
      names={false}
      positions={false}
      muted={undefined}
      loop={null}
      washed={washed}
      systems={systems}
      onJump={onJump}
      onLoopChange={STILL}
    />
  )
}

const PAPER = 'overflow-hidden card px-4 pt-6 pb-8 text-foreground print:ring-0'

function Opening({ song }: { song: SharedSong }) {
  const { t } = useTranslation('piece')
  const laptop = useMediaQuery(LAPTOP)
  return (
    <figure role="img" aria-label={t('firstPage')} className={PAPER}>
      <div aria-hidden inert>
        <Sheet
          song={song}
          bars={OPENING_BARS}
          systems={OPENING_SYSTEMS[laptop ? 'laptop' : 'phone']}
        />
      </div>
    </figure>
  )
}

function ReadSong({ song }: { song: SharedSong }) {
  const { t } = useTranslation('songs')
  const piece = useMemo(() => chartOf(song), [song])
  const performance = useMemo(
    () => arrangePiece(piece, { ...ownChoice(piece), tune: true }, catalogPatterns),
    [piece],
  )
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
      <div className={PAPER}>
        <Sheet
          song={song}
          playing={playing ? (run.cues[reached ?? 0]?.beatGroup ?? 0) : null}
          onJump={(group) => playFrom(performance.beatGroups[group]?.tick ?? 0)}
        />
      </div>
    </div>
  )
}

const runFrom = (performance: Performance, tempo: number, fromTick: Tick) =>
  schedule(performance, { tempo, hands: audibleHands('both'), fromTick })
