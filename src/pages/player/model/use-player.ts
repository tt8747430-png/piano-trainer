import { usePatternsRepository } from '@/entities/pattern'
import { useEffect, useEffectEvent, useMemo, useState } from 'react'
import {
  hasWrittenStaves,
  keyShift,
  pieceFit,
  selectRecordingOffset,
  useSheetHeadings,
  usePieces,
  usePiecesStoreApi,
  playersOf,
  isDegreePiece,
  movementKey,
  type Piece,
  type PieceId,
  arrangePiece,
  simplifies,
  type SongVersion,
  type PracticeChoice,
  playerStaves,
} from '@/entities/piece'
import type { StaffId } from '@/shared/lib/notation'
import { selectPlayback, useSettings } from '@/entities/settings'
import { useProgress, useProgressStoreApi, withWaitScore } from '@/entities/progress'
import { WEAK } from '@/entities/take'
import {
  readStaves,
  stavesParam,
  trackOf,
  withTrack,
  writtenBarAt,
  printedBars,
  writtenBarOf,
  type PlayerStaves,
  type TrackChoice,
  type TrackId,
  waitsForNotes,
  useLiveTempo,
  type LiveTempoControls,
} from '@/features/playback'
import { playedOf, recordedMovement, recordingsOfSong, useRecordings } from '@/entities/recording'
import { offsetRecording } from '@/features/edit-score'
import { recordingShifted, type Recording } from '@/shared/lib/schedule'
import {
  recordPass,
  recordPractised,
  useAtTheKeys,
  usePracticeClock,
  useSongPlayRecord,
} from '@/features/progress'
import { useShallowStable } from '@/shared/lib'
import { opensOnPickup } from '@/shared/lib/music'
import type { SetupChange } from '@/widgets/player-setup'
import { controlsFor, passReport, usePracticePlayer, type PlayerControl } from '@/widgets/player'
import { resolveChoice, searchPatch, type PlayerSearch } from './player-search'
import type { WalkingPlayerOf } from './player-of'

interface PiecePlayerOf extends WalkingPlayerOf<PracticeChoice, SetupChange> {
  readonly controls: ReadonlySet<PlayerControl>
  readonly staves: PlayerStaves
  readonly simplifies: boolean
  setVersion(version: SongVersion): void
  changeTrack(id: TrackId, change: Partial<TrackChoice>): void
  readonly movementKey: PieceId
  readonly played: Recording | undefined
  readonly syncBars: readonly number[]
  readonly recordingOffset: number
  readonly live: LiveTempoControls
  readonly mine: readonly StaffId[] | null
  offsetRecording(ms: number): void
  readonly bestBefore: number | null
}

const GOOD_PASS = WEAK * 100

export function usePlayer(
  piece: Piece,
  search: PlayerSearch,
  setSearch: (patch: Partial<PlayerSearch>) => void,
  onPlayedThrough: () => void,
): PiecePlayerOf {
  const fit = useMemo(() => pieceFit(piece), [piece])
  const controls = useMemo(() => controlsFor(hasWrittenStaves(piece) ? 'score' : 'chart'), [piece])
  const staves = useMemo(() => readStaves(search.staves), [search.staves])
  const progress = useProgressStoreApi()
  const patterns = usePatternsRepository()
  const params = useShallowStable({
    transpose: search.transpose,
    tonic: search.tonic,
    tkey: search.tkey,
    tchords: search.tchords,
    clef: search.clef,
    pattern: search.pattern,
    rh: search.rh,
    lh: search.lh,
    inversion: search.inversion,
    nearest: search.nearest,
    chordSize: search.chordSize,
    version: search.version,
    harmony: search.harmony,
  })
  const choice = useMemo(() => resolveChoice(piece, params, patterns), [piece, params, patterns])
  const repeats = useSettings((state) => selectPlayback(state).repeats)
  const again = useSettings((state) => selectPlayback(state).repeatsAfterJump)
  const performance = useMemo(
    () => arrangePiece(piece, choice, patterns, { unfold: repeats, again }),
    [piece, choice, patterns, repeats, again],
  )
  const syncBars = useMemo(() => {
    const whole = repeats
      ? performance
      : arrangePiece(piece, choice, patterns, { unfold: true, again })
    return printedBars(whole)
  }, [piece, choice, patterns, repeats, again, performance])
  const headings = useSheetHeadings(piece)
  const semitones = keyShift(piece, choice.tonic)
  const playsRecording = trackOf(staves, 'recording').play
  const pieces = usePiecesStoreApi()
  const key = isDegreePiece(piece) ? piece.id : movementKey(piece.id, piece)
  const played = useRecordings((state) =>
    playedOf(recordedMovement(piece, key), recordingsOfSong(state, key)),
  )
  const offset = usePieces((state) => (played ? selectRecordingOffset(state, key, played.id) : 0))
  const recording = useMemo(
    () =>
      playsRecording && played
        ? {
            recording: recordingShifted(played, offset / 1000),
            semitones,
            tempo: piece.tempo,
            bars: performance.bars.map((bar) => bar.startTick),
          }
        : null,
    [playsRecording, played, semitones, offset, piece.tempo, performance.bars],
  )
  const live = useLiveTempo(key, performance, search.tempo ?? piece.tempo)
  const mine = useMemo(() => {
    const part = (isDegreePiece(piece) ? [] : playersOf(piece)).find(
      (each) => each.id === search.part,
    )
    return part ? playerStaves(part) : null
  }, [piece, search.part])
  const player = usePracticePlayer(
    live.performance,
    search,
    setSearch,
    piece.tempo,
    recording,
    staves,
    mine,
    onPlayedThrough,
  )
  const { passes } = player.practice.state
  const { state } = player.practice
  const waiting = state.playing && waitsForNotes(state.mode)
  const atTheKeys = useAtTheKeys(
    state.playing && !waiting,
    waiting,
    `${state.beatGroup}:${state.received.length}:${state.ahead.length}:${state.wrongHere.length}`,
  )
  usePracticeClock(atTheKeys)
  useEffect(() => {
    if (atTheKeys) recordPractised(progress, piece.id, new Date())
  }, [atTheKeys, progress, piece.id])
  const lastBar = writtenBarOf(performance, performance.bars.length - 1)
  const pickup = opensOnPickup(performance.bars, performance.meter)
  useSongPlayRecord(
    key,
    atTheKeys,
    writtenBarAt(performance, player.practice.state.beatGroup),
    lastBar,
    pickup,
  )
  const bestNow = useProgress((now) => now.songs[key]?.best[state.hands] ?? null)
  const [before, setBefore] = useState<{ passes: number; best: number | null }>({
    passes,
    best: null,
  })
  if (before.passes !== passes)
    setBefore({ passes, best: state.loop || state.lastPassSlips === null ? before.best : bestNow })
  const bestBefore = before.best
  const recordFinished = useEffectEvent(() => {
    const { lastPassSlips, loop, hands } = state
    if (lastPassSlips === null) return
    const { score } = passReport(performance, hands, lastPassSlips, loop)
    const whole = { first: 0, last: performance.bars.length - 1 }
    if (score >= GOOD_PASS) recordPass(progress, key, player.loop ?? whole, new Date())
    if (loop) return
    const { songs } = progress.getState()
    const next = withWaitScore(songs, key, hands, score, lastBar + 1, pickup, new Date())
    if (next !== songs) progress.setState({ songs: next })
  })
  useEffect(() => {
    if (passes > 0) recordFinished()
  }, [passes])
  const size = choice.chordSize
  const simplified = useMemo(() => simplifies(piece, size), [piece, size])
  return {
    choice,
    performance,
    player,
    bestBefore,
    fit,
    headings,
    controls,
    staves,
    simplifies: simplified,
    changeSetup: (change) => setSearch(searchPatch(piece, change)),
    setVersion: (next) => setSearch({ version: next }),
    changeTrack: (id, change) => setSearch({ staves: stavesParam(withTrack(staves, id, change)) }),
    movementKey: key,
    played,
    syncBars,
    recordingOffset: offset,
    live,
    offsetRecording: (ms) => {
      if (played) offsetRecording(pieces, key, played.id, ms)
    },
    mine,
  }
}
