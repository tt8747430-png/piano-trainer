import { useTranslation } from 'react-i18next'
import { say } from '@piano/ui'
import { usePatternsRepository } from '@/entities/pattern'
import { useEffect, useEffectEvent, useMemo, useState } from 'react'
import {
  keyShift,
  pieceFit,
  selectRecordingOffset,
  useSheetHeadings,
  usePieces,
  playersOf,
  writtenIn,
  isDegreePiece,
  movementKey,
  type Piece,
  type PieceId,
  arrangePiece,
  type PracticeChoice,
  playerStaves,
} from '@/entities/piece'
import type { StaffId } from '@piano/music/notation'
import { selectPlayback, useSettings } from '@/entities/settings'
import { useProgress, useProgressStoreApi, withWaitScore } from '@/entities/progress'
import { WEAK, weakAfter } from '@/entities/take'
import {
  isCleanPass,
  speedUp,
  readStaves,
  trackOf,
  writtenBarAt,
  printedBars,
  writtenBarOf,
  type PlayerStaves,
  waitsForNotes,
  type BarRange,
  useLiveTempo,
  type LiveTempoControls,
} from '@/features/playback'
import { playedOf, recordedMovement, recordingsOfSong, useRecordings } from '@/entities/recording'
import { recordingShifted, type Recording } from '@/shared/lib/schedule'
import {
  recordPass,
  recordPractised,
  useAtTheKeys,
  usePracticeClock,
  useSongPlayRecord,
} from '@/features/progress'
import { useShallowStable } from '@/shared/lib'
import { opensOnPickup } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'
import type { SetupChange } from '@/widgets/player-setup'
import { passReport, usePracticePlayer } from '@/widgets/player'
import { grownLoop } from './growing-loop'
import { nextTurn, turnsIn } from './hands-in-turn'
import { resolveChoice, searchPatch, type PlayerSearch } from './player-search'
import type { WalkingPlayerOf } from './player-of'
import { usePlayedLoops, type NamedLoop } from './use-played-loops'

const NO_ZONES: readonly BarRange[] = []

interface PiecePlayerOf extends WalkingPlayerOf<PracticeChoice, SetupChange> {
  readonly staves: PlayerStaves
  readonly movementKey: PieceId
  readonly played: Recording | undefined
  readonly syncBars: readonly number[]
  readonly live: LiveTempoControls
  readonly mine: readonly StaffId[] | null
  readonly bestBefore: number | null
  readonly weak: readonly BarRange[]
  readonly loops: readonly NamedLoop[]
}

const GOOD_PASS = WEAK * 100

export function usePlayer(
  piece: Piece,
  search: PlayerSearch,
  setSearch: (patch: Partial<PlayerSearch>) => void,
  onPlayedThrough: () => void,
): PiecePlayerOf {
  const { t } = useTranslation('player')
  const fit = useMemo(() => pieceFit(piece), [piece])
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
  const speedStep = useSettings((state) => selectPlayback(state).speedStep)
  const again = useSettings((state) => selectPlayback(state).repeatsAfterJump)
  const performance = useMemo(
    () => arrangePiece(piece, choice, patterns),
    [piece, choice, patterns],
  )
  const repeated = useMemo(
    () => arrangePiece(piece, choice, patterns, { unfold: true, again }),
    [piece, choice, patterns, again],
  )
  const syncBars = useMemo(() => printedBars(repeated), [repeated])
  const inOrder = repeats && search.loop === undefined ? repeated : performance
  const headings = useSheetHeadings(piece)
  const semitones = keyShift(piece, choice.tonic)
  const playsRecording = trackOf(staves, 'recording').play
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
            bars: inOrder.bars.map((bar) => bar.startTick),
          }
        : null,
    [playsRecording, played, semitones, offset, piece.tempo, inOrder.bars],
  )
  const live = useLiveTempo(key, inOrder, search.tempo ?? piece.tempo)
  const mine = useMemo(() => {
    const shown = writtenIn(piece, choice.version)
    const part = (isDegreePiece(shown) ? [] : playersOf(shown)).find(
      (each) => each.id === search.part,
    )
    return part ? playerStaves(part) : null
  }, [piece, choice.version, search.part])
  const player = usePracticePlayer(
    performance,
    search,
    setSearch,
    piece.tempo,
    recording,
    staves,
    mine,
    onPlayedThrough,
    live.performance,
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
  const bestNow = useProgress((now) => (mine ? null : (now.songs[key]?.best[state.hands] ?? null)))
  const [before, setBefore] = useState<{ passes: number; best: number | null }>({
    passes,
    best: null,
  })
  if (before.passes !== passes)
    setBefore({ passes, best: state.loop || state.lastPassSlips === null ? before.best : bestNow })
  const bestBefore = before.best
  const [marked, setMarked] = useState<{
    passes: number
    performance: Performance
    zones: readonly BarRange[]
  }>({ passes, performance, zones: NO_ZONES })
  if (marked.passes !== passes || marked.performance !== performance) {
    const zones = marked.performance === performance ? marked.zones : NO_ZONES
    setMarked({
      passes,
      performance,
      zones:
        marked.passes === passes || state.lastPassSlips === null
          ? zones
          : weakAfter(
              zones,
              player.loop,
              passReport(performance, state, state.lastPassSlips, state.loop).weak,
            ),
    })
  }
  const loops = usePlayedLoops(
    key,
    performance,
    player,
    waitsForNotes(state.mode) ? search.growth : undefined,
  )
  const harderLoop = () => {
    const turns = search.turns && !mine && player.loop ? turnsIn(performance, player.loop) : null
    const turn = turns && nextTurn(turns, state.hands)
    if (turn && turn !== turns[0] && turn !== 'rh') {
      player.setHands(turn)
      say(t(`handsInTurn.now.${turn}`))
      return
    }
    const startAgain = (words: string, loop: BarRange | null) => {
      const first = turns && loop ? turnsIn(performance, loop)[0] : null
      if (first) player.setHands(first)
      say(first === 'rh' ? `${words} ${t('handsInTurn.again')}` : words)
    }
    const faster = search.speedTraining
      ? speedUp(player.tempo, player.ownTempo, speedStep)
      : undefined
    if (faster) {
      const next = Math.min(faster.until, player.tempo + faster.step)
      player.setTempo(next)
      startAgain(t('speedTraining.raised', { tempo: next }), player.loop)
    } else if (player.loop && search.growth) {
      const { first, last } = grownLoop(player.loop, search.growth, performance.bars.length)
      if (first === player.loop.first && last === player.loop.last) return
      player.setLoop({ first, last })
      const numbers = printedBars(performance)
      startAgain(t('growingLoop.grown', { first: numbers[first], last: numbers[last] }), {
        first,
        last,
      })
    }
  }
  const recordFinished = useEffectEvent(() => {
    const { lastPassSlips, loop, hands } = state
    if (lastPassSlips === null) return
    const { score } = passReport(performance, state, lastPassSlips, loop)
    const whole = { first: 0, last: performance.bars.length - 1 }
    if (score >= GOOD_PASS) recordPass(progress, key, player.loop ?? whole, new Date())
    if (loop) {
      if (isCleanPass(lastPassSlips)) harderLoop()
      return
    }
    if (mine) return
    const { songs } = progress.getState()
    const next = withWaitScore(songs, key, hands, score, lastBar + 1, pickup, new Date())
    if (next !== songs) progress.setState({ songs: next })
  })
  useEffect(() => {
    if (passes > 0) recordFinished()
  }, [passes])
  return {
    choice,
    performance,
    player,
    bestBefore,
    loops,
    weak: marked.zones,
    fit,
    headings,
    staves,
    changeSetup: (change) => setSearch(searchPatch(piece, change)),
    movementKey: key,
    played,
    syncBars,
    live,
    mine,
  }
}
