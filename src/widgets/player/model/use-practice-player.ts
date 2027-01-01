import type { KeyMark, VerdictMark } from '@piano/ui/music'
import { useCallback, useMemo, useRef } from 'react'
import { useShallow } from 'zustand/react/shallow'
import {
  PAN,
  selectMidi,
  selectOtherHand,
  selectPlayback,
  selectPractice,
  selectScoreView,
  selectSound,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import {
  hiddenStaves,
  loopParam,
  pedalKeys,
  songRange,
  learnersMusic,
  practiceMarks,
  practisedHands,
  readLoop,
  rhythmMarks,
  tappedBy,
  tapsRhythm,
  useRhythmKeys,
  followsPlayer,
  waitsForNotes,
  usePractice,
  type BarRange,
  type Mix,
  type PlayerStaves,
  type Practice,
  type PracticeMode,
  clickVoice,
  heardAs,
  isMidiConnected,
  useMicrophoneNotes,
  useMidiConnection,
  type MicrophoneInput,
} from '@/features/playback'
import { setPracticeToggle, setScoreView } from '@/features/preferences'
import type { Performance } from '@piano/music/arrangement'
import { beatsPerBar, type KeyRange, type Midi, type Hands } from '@piano/music'
import type { StaffId } from '@piano/music/notation'
import {
  audibleHands,
  pedalSpanAt,
  volumeGain,
  type RecordingAlong,
  type SwingFeel,
} from '@/shared/lib/schedule'
import { COMPUTER_KEYBOARD, useWakeLock } from '@/shared/lib'
import { reachLoop, type LoopReach } from './loop-reach'
import type { Between, PracticeView } from './practice-view'
import { modeFeedback, type ModeFeedback } from './mode-feedback'
import { SLOWER, speedTempo } from './speeds'

const NO_CHANGE: PlayerStaves = {}
const MICROPHONE_LAG_MS = 50

const MUTED: Readonly<Record<Hands, StaffId | undefined>> = {
  both: undefined,
  rh: 'bass',
  lh: 'treble',
}

export interface PracticePlayer {
  readonly practice: Practice
  readonly tempo: number
  readonly ownTempo: number
  readonly shownTempo: number
  readonly loop: BarRange | null
  readonly range: KeyRange
  readonly marks: ReadonlyMap<Midi, KeyMark>
  readonly wrong: ReadonlySet<Midi> | undefined
  readonly feedback: ModeFeedback | null
  readonly muted: StaffId | undefined
  readonly hidden: readonly StaffId[]
  readonly fingers: boolean
  readonly names: boolean
  readonly positions: boolean
  readonly click: boolean
  readonly performance: Performance
  readonly learners: Performance
  readonly pedalDown: boolean
  readonly pedalKeys: ReadonlySet<Midi>
  readonly keys: boolean
  readonly practised: Hands
  readonly microphone: MicrophoneInput
  readonly verdicts: ReadonlyMap<string, VerdictMark> | undefined
  setClick(on: boolean): void
  setKeys(on: boolean): void
  setMode(mode: PracticeMode): void
  listenAt(tempo: number): void
  readonly speedTraining: boolean
  setSpeedTraining(on: boolean): void
  setHands(hands: Hands): void
  setSwing(feel: SwingFeel): void
  readonly rest: number
  setRest(beats: number): void
  readonly between: Between
  setBetween(between: Between): void
  readonly repeats: number | null
  setRepeats(times: number | null): void
  setTempo(tempo: number): void
  toggleLoop(): void
  setLoop(loop: BarRange | null): void
  reachLoop(by: LoopReach, direction: -1 | 1): void
  tapKey(key: Midi, typed?: boolean): void
}

export function usePracticePlayer(
  performance: Performance,
  view: PracticeView,
  setView: (patch: Partial<PracticeView>) => void,
  ownTempo: number,
  recording: RecordingAlong | null = null,
  staves: PlayerStaves = NO_CHANGE,
  mine: readonly StaffId[] | null = null,
  onPlayedThrough?: () => void,
  played: Performance = performance,
): PracticePlayer {
  useWakeLock()
  const settings = useSettingsStoreApi()
  const toggles = useSettings(selectPractice)
  const savedKeys = useSettings((state) => selectScoreView(state).keys)
  const keysShown = useSettings((state) => selectScoreView(state).range)
  const click = view.click ?? toggles.metronome
  const sound = useSettings(selectSound)
  const latency = useSettings((state) => selectMidi(state).latency)
  const otherHand = useSettings(selectOtherHand)
  const playback = useSettings(selectPlayback)
  const voicing = useSettings(useShallow(({ metronome }) => clickVoice(metronome, metronome.meter)))
  const mix = useMemo<Mix>(
    () => ({
      master: volumeGain(sound.master),
      ...Object.fromEntries(
        Object.entries(sound.staves).map(([staff, percent]) => [staff, volumeGain(percent ?? 100)]),
      ),
      ...Object.fromEntries(
        Object.entries(staves).flatMap(([track, choice]) =>
          choice?.play === false ? [[track, 0]] : [],
        ),
      ),
      recording: volumeGain(sound.recording),
      click: volumeGain(sound.click),
      pans: Object.fromEntries(
        Object.entries(sound.pans).map(([staff, pan]) => [staff, (pan ?? 0) / PAN.max]),
      ),
    }),
    [sound, staves],
  )
  const tempo = view.tempo ?? ownTempo
  const loop = useMemo(
    () => readLoop(view.loop, performance.bars.length),
    [view.loop, performance.bars.length],
  )
  const practisedHand = view.hands
  const playsThrough =
    onPlayedThrough !== undefined &&
    view.mode === 'listen' &&
    !loop &&
    !view.speedTraining &&
    view.rest === undefined
  const practice = usePractice(performance, {
    mode: view.mode,
    hands: practisedHand,
    played,
    mine,
    tempo,
    ownTempo,
    ...(view.target !== undefined ? { ceiling: view.target } : {}),
    speedTraining: view.speedTraining,
    swing: view.swing,
    espressivo: playback.espressivo,
    rubato: playback.rubato,
    balance: playback.balance,
    finalGap: playback.finalGap,
    loop,
    metronome: click,
    countIn: playback.countdown !== 'none',
    speedStep: playback.speedStep,
    voicing,
    rest: view.rest ?? 0,
    ...(view.restSilent ? { restSilent: true } : {}),
    ...(loop && view.repeats !== undefined ? { repeats: view.repeats } : {}),
    ...(playsThrough ? { repeats: 1, onEnd: onPlayedThrough } : {}),
    recording,
    mix,
    latency,
  })
  const { state, press, tap } = practice
  const waiting = waitsForNotes(state.mode)
  const follows = followsPlayer(state.mode)
  const answers = waiting || follows
  const rhythm = tapsRhythm(state.mode)
  const received = waiting ? state.received : undefined
  const hands = useMemo(() => {
    if (mine) return audibleHands('both')
    return answers ? practisedHands(practisedHand) : audibleHands(practisedHand)
  }, [answers, practisedHand, mine])
  const range = useMemo(() => songRange(performance, keysShown), [performance, keysShown])
  const learners = useMemo(() => learnersMusic(performance, mine), [performance, mine])
  const marks = useMemo(
    () =>
      practiceMarks(learners, state.beatGroup, {
        hands,
        held: !answers,
        ...(received ? { received } : {}),
      }),
    [learners, state.beatGroup, hands, received, answers],
  )
  const wrong = useMemo(
    () => (state.wrong === null ? undefined : new Set([state.wrong])),
    [state.wrong],
  )
  const { connection } = useMidiConnection()
  const microphone = useMicrophoneNotes(
    (answers || rhythm) && !isMidiConnected(connection),
    (key) =>
      rhythm
        ? tap(globalThis.performance.now() - MICROPHONE_LAG_MS, null)
        : press(heardAs(key, state.expected), null),
  )
  const tapKey = useCallback(
    (key: Midi, typed = false) => {
      const device = typed ? COMPUTER_KEYBOARD : null
      if (answers) press(key, device)
      else if (rhythm) tap(globalThis.performance.now(), device)
    },
    [answers, rhythm, press, tap],
  )
  useRhythmKeys(rhythm && state.playing, (pageTime) => tap(pageTime, COMPUTER_KEYBOARD))
  const run = practice.rhythm
  const verdicts = useMemo(
    () =>
      run ? rhythmMarks(performance, tappedBy({ hands: practisedHand, mine }), run) : undefined,
    [run, performance, practisedHand, mine],
  )
  const bar = performance.beatGroups[state.beatGroup]?.bar ?? 0
  const heldByPedal = useMemo(
    () => pedalKeys(learners, state.beatGroup),
    [learners, state.beatGroup],
  )
  const hidden = useMemo(() => hiddenStaves(staves), [staves])
  const anchor = useRef<number | null>(null)

  return {
    practice,
    tempo,
    ownTempo,
    shownTempo: practice.passTempo ?? tempo,
    loop,
    range,
    marks,
    wrong,
    feedback: modeFeedback(performance, state),
    muted: otherHand.look === 'dim' ? MUTED[practisedHand] : undefined,
    hidden,
    fingers: toggles.fingerNumbers,
    names: toggles.namedNotes,
    positions: toggles.positions,
    click,
    performance,
    learners,
    pedalDown:
      pedalSpanAt(performance.pedal, performance.beatGroups[state.beatGroup]?.tick ?? 0) !== null,
    pedalKeys: heldByPedal,
    keys: view.keys ?? savedKeys,
    practised: practisedHand,
    microphone,
    verdicts,
    setClick: (on) =>
      view.click === undefined
        ? setPracticeToggle(settings, 'metronome', on)
        : setView({ click: on }),
    setKeys: (on) =>
      view.keys === undefined ? setScoreView(settings, { keys: on }) : setView({ keys: on }),
    setMode: (mode) => setView({ mode }),
    listenAt: (next) => setView({ mode: 'listen', tempo: next === ownTempo ? undefined : next }),
    speedTraining: view.speedTraining,
    setSpeedTraining: (on) =>
      setView({
        speedTraining: on,
        ...(on && tempo >= ownTempo ? { tempo: speedTempo(ownTempo, SLOWER) } : {}),
      }),
    setHands: (next) => setView({ hands: next }),
    setSwing: (feel) => setView({ swing: feel }),
    rest: view.rest ?? 0,
    setRest: (beats) => setView({ rest: beats > 0 ? beats : undefined }),
    between: view.rest === undefined ? 'none' : view.restSilent ? 'rest' : 'countIn',
    setBetween: (between) =>
      setView({
        rest: between === 'none' ? undefined : beatsPerBar(performance.meter),
        restSilent: between === 'rest' ? true : undefined,
      }),
    repeats: view.repeats ?? null,
    setRepeats: (times) => setView({ repeats: times ?? undefined }),
    setTempo: (next) => setView({ tempo: next === ownTempo ? undefined : next }),
    toggleLoop: () => setView({ loop: loop ? undefined : loopParam({ first: bar, last: bar }) }),
    setLoop: (next) => setView({ loop: next ? loopParam(next) : undefined }),
    reachLoop: (by, direction) => {
      const reached = reachLoop(loop, anchor.current, bar, by, direction, performance.bars.length)
      anchor.current = reached.anchor
      setView({ loop: loopParam(reached.loop) })
    },
    tapKey,
  }
}
