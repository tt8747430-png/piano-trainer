import type { Hands, Midi, Tick } from '@piano/music'
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { flushSync } from 'react-dom'
import { PLAY_DELAY, type PlayHandle, type SoundGain, type SoundPan } from '@/shared/api/audio'
import { lessLatency, type Latencies } from '@/shared/lib'
import type { Performance } from '@piano/music/arrangement'
import type { StaffId } from '@piano/music/notation'
import {
  audibleHands,
  beatGroupSounds,
  sampledSounds,
  schedule,
  untilNextBeatGroup,
  type ClickVoicing,
  type RecordingAlong,
  type Espressivo,
  type Rubato,
  type SwingFeel,
  type RestBetween,
  type Pass,
} from '@/shared/lib/schedule'
import { useServices } from '@/shared/lib/services'
import { loopBeatGroups, loopTicks, type BarRange, type BeatGroupRange } from './loop'
import { learnersMusic } from './marks'
import { heardIn, mixGain, mixPan, partGain, turnedUp, type Mix } from './mix'
import {
  accompanyingHands,
  backTarget,
  beginsFollowing,
  initialPractice,
  practiceReducer,
  practisedBy,
  practisedHands,
  tappedBy,
  type PracticeEvent,
  type PracticeState,
} from './practice-machine'
import { startFollowing } from './follow-transport'
import {
  followsClock,
  followsPlayer,
  tapsRhythm,
  waitsForNotes,
  type PracticeMode,
} from './practice-mode'
import {
  rhythmOnsets,
  rhythmOver,
  rhythmSoFar,
  tapsCountFrom,
  type RhythmOnset,
  type RhythmRun,
} from './rhythm-taps'
import { speedUp } from './speed'
import { startTransport, type Transport } from './transport'
import { writtenBarOf } from './written-bar'
import { writtenPlace } from './written-place'

export interface PracticeSetup {
  readonly mode: PracticeMode
  readonly hands: Hands
  readonly played?: Performance
  readonly mine?: readonly StaffId[] | null
  readonly tempo: number
  readonly ownTempo: number
  readonly ceiling?: number
  readonly speedTraining: boolean
  readonly swing: SwingFeel
  readonly espressivo?: Espressivo
  readonly rubato?: Rubato
  readonly balance?: boolean
  readonly finalGap?: number
  readonly loop: BarRange | null
  readonly metronome: boolean
  readonly countIn: boolean
  readonly voicing?: ClickVoicing
  readonly speedStep?: number
  readonly rest: RestBetween
  readonly restSilent?: boolean
  readonly once?: boolean
  readonly recording: RecordingAlong | null
  readonly mix: Mix
  readonly latency: Latencies
  readonly accompany?: boolean
  readonly onEnd?: () => void
}

export interface Practice {
  readonly state: PracticeState
  readonly passTempo: number | null
  readonly clock: (() => Tick | null) | null
  readonly ahead?: () => readonly number[]
  readonly counting: number | null
  readonly rhythm: RhythmRun | null
  play(): void
  stop(): void
  next(): void
  prev(): void
  playFromStart(): void
  readonly backBar: number | null
  back(): void
  jumpToBeatGroup(beatGroup: number): void
  turnBar(by: -1 | 1): void
  press(midi: Midi, device: string | null): void
  tap(pageTime: number, device: string | null): void
  readonly hearing: boolean
  hearBar(): void
}

const CORRECT_PAUSE_MS = 150
const PAUSE_BEATS = 2

const sameLoop = (a: BeatGroupRange | null, b: BeatGroupRange | null) =>
  a === b || (a !== null && b !== null && a.first === b.first && a.last === b.last)

const sameStaves = (a: readonly StaffId[] | null, b: readonly StaffId[] | null) =>
  a === b || (a !== null && b !== null && a.join() === b.join())

const silenced = (mix: Mix, staves: readonly StaffId[]): Mix => ({
  ...mix,
  ...Object.fromEntries(staves.map((staff) => [staff, 0])),
})

export function usePractice(performance: Performance, setup: PracticeSetup): Practice {
  const played = setup.played ?? performance
  const practice = usePlayed(played, setup)
  const { state, clock, rhythm, jumpToBeatGroup } = practice
  const place = useMemo(
    () => (played === performance ? null : writtenPlace(performance, played)),
    [performance, played],
  )
  const shown = useMemo(
    () => (place ? { ...state, ...printedState(state, performance, place) } : state),
    [state, performance, place],
  )
  const shownClock = useMemo(() => {
    if (!place || !clock) return clock
    return () => {
      const tick = clock()
      return tick === null ? null : place.tick(tick)
    }
  }, [clock, place])
  const ahead = useCallback(
    () => played.beatGroups.slice(state.beatGroup).map(({ bar }) => writtenBarOf(played, bar)),
    [played, state.beatGroup],
  )
  const shownRhythm = useMemo(
    () =>
      place && rhythm
        ? {
            ...rhythm,
            onsets: rhythm.onsets.map((onset) => ({
              ...onset,
              beatGroup: place.beatGroup(onset.beatGroup),
            })),
          }
        : rhythm,
    [rhythm, place],
  )
  return {
    ...practice,
    state: shown,
    clock: shownClock,
    ahead,
    rhythm: shownRhythm,
    backBar:
      practice.backBar === null || !place
        ? practice.backBar
        : writtenBarOf(played, practice.backBar),
    jumpToBeatGroup: (beatGroup) => jumpToBeatGroup(place ? place.played(beatGroup) : beatGroup),
  }
}

const printedState = (
  state: PracticeState,
  performance: Performance,
  { beatGroup, byBar }: ReturnType<typeof writtenPlace>,
) => ({
  performance,
  beatGroup: beatGroup(state.beatGroup),
  startedAt: beatGroup(state.startedAt),
  slips: byBar(state.slips),
  pauses: byBar(state.pauses),
  played: byBar(state.played),
  lastPassSlips: state.lastPassSlips && byBar(state.lastPassSlips),
  lastPassPauses: state.lastPassPauses && byBar(state.lastPassPauses),
})

function usePlayed(performance: Performance, setup: PracticeSetup): Practice {
  const { audio, midi } = useServices()
  const mine = setup.mine ?? null
  const loopFirst = setup.loop?.first
  const loopLast = setup.loop?.last
  const bars = useMemo(
    () =>
      loopFirst === undefined || loopLast === undefined
        ? null
        : { first: loopFirst, last: loopLast },
    [loopFirst, loopLast],
  )
  const loop = useMemo(() => (bars ? loopBeatGroups(performance, bars) : null), [performance, bars])
  const passage = useMemo(
    () => (bars && loop ? loopTicks(performance, bars) : { from: 0, to: performance.totalTicks }),
    [performance, bars, loop],
  )
  const [state, dispatch] = useReducer(practiceReducer, undefined, () =>
    initialPractice(performance, setup.mode, setup.hands, loop, mine),
  )
  const [passTempo, setPassTempo] = useState<number | null>(null)
  const [counting, setCounting] = useState<number | null>(null)
  const [passRequest, setPassRequest] = useState(0)

  if (
    state.performance !== performance ||
    state.mode !== setup.mode ||
    state.hands !== setup.hands ||
    !sameStaves(state.mine, mine) ||
    !sameLoop(state.loop, loop)
  ) {
    dispatch({ type: 'configure', performance, mode: setup.mode, hands: setup.hands, mine, loop })
  }

  const { tempo, ownTempo, speedTraining, swing, metronome, countIn } = setup
  const mix = useMemo(
    () => (mine && setup.mode !== 'listen' ? silenced(setup.mix, mine) : setup.mix),
    [mine, setup.mode, setup.mix],
  )
  const restBeats = setup.rest
  const { restSilent, once, espressivo, rubato, balance, finalGap } = setup
  const mixed = useRef(mix)
  const accompanyAll = useRef(setup.accompany !== false || mine !== null)
  useLayoutEffect(() => {
    mixed.current = mix
    accompanyAll.current = setup.accompany !== false || mine !== null
  })
  const gain = useCallback<SoundGain>((sound) => mixGain(() => mixed.current)(sound), [])
  const pan = useCallback<SoundPan>((sound) => mixPan(() => mixed.current)(sound), [])
  const rhythm = tapsRhythm(state.mode)
  const heard = heardIn(
    rhythm && mine === null
      ? state.hands === 'both'
        ? { rh: false, lh: false, staff: false }
        : accompanyingHands(state.hands)
      : audibleHands(setup.accompany === false && mine === null ? state.hands : 'both'),
    mix,
  )
  const { rh, lh, staff } = heard
  const clicks = partGain(mix, 'click') > 0
  const recording = partGain(mix, 'recording') > 0 ? setup.recording : null
  const up =
    speedTraining && !rhythm
      ? speedUp(tempo, setup.ceiling ?? ownTempo, setup.speedStep)
      : undefined
  const upStep = up?.step
  const upUntil = up?.until
  const following = followsPlayer(state.mode) && state.playing
  const clocked = followsClock(state.mode) && state.playing && !following

  const run = useRef<{ readonly tempo: number; readonly sounding: number | null } | null>(null)
  const transport = useRef<Transport | null>(null)
  const passFrom = useEffectEvent(() => ({
    tick: state.performance.beatGroups[state.beatGroup]?.tick,
    countIn,
    voicing: setup.voicing,
  }))

  const onsets = useRef<RhythmOnset[]>([])
  const taps = useRef<number[]>([])
  const countsFrom = useRef(-Infinity)
  const [rhythmRun, setRhythmRun] = useState<RhythmRun | null>(null)
  const heardNow = useCallback(() => audio.audioTimeAt(globalThis.performance.now()), [audio])
  const judgeSoFar = useEffectEvent(() => {
    if (rhythm) setRhythmRun(rhythmSoFar(onsets.current, taps.current, heardNow()))
  })
  const scheduled = useEffectEvent((pass: Pass) => {
    if (!rhythm) return
    const practised = tappedBy(state)
    if (onsets.current.length === 0) countsFrom.current = tapsCountFrom(pass.cues, pass.start)
    onsets.current.push(...rhythmOnsets(state.performance, practised, pass.cues, pass.start))
  })
  const ended = useEffectEvent(() => {
    if (rhythm) setRhythmRun(rhythmOver(onsets.current, taps.current))
    dispatch({ type: 'end' })
    setup.onEnd?.()
  })

  useEffect(() => {
    if (!clocked) {
      run.current = null
      return
    }
    const first = run.current === null
    const carried =
      run.current?.tempo === tempo && upStep !== undefined ? run.current.sounding : null
    run.current = { tempo, sounding: carried }
    onsets.current = []
    taps.current = []
    const from = passFrom()
    const started = startTransport(
      audio,
      state.performance,
      {
        tempo: carried ?? tempo,
        hands: { rh, lh, staff },
        range: passage,
        fromTick: from.tick ?? passage.from,
        speedUp:
          upStep === undefined || upUntil === undefined
            ? undefined
            : { step: upStep, until: upUntil },
        countIn: first && (rhythm || from.countIn),
        voicing: from.voicing,
        metronome: rhythm || metronome,
        clicks,
        swing,
        ...(espressivo ? { espressivo } : {}),
        ...(rubato ? { rubato } : {}),
        ...(balance ? { balance } : {}),
        ...(finalGap ? { finalGap } : {}),
        rest: restBeats,
        ...(restSilent ? { restSilent } : {}),
        once: rhythm || once === true,
      },
      {
        reach: (beatGroup) => {
          flushSync(() => dispatch({ type: 'reach', beatGroup }))
          judgeSoFar()
        },
        tempo: (sounding) => {
          run.current = { tempo, sounding }
          setPassTempo(sounding)
        },
        count: setCounting,
        end: ended,
        pass: scheduled,
      },
      { recording, mix: () => mixed.current },
    )
    transport.current = started
    return () => {
      started.stop()
      if (transport.current === started) transport.current = null
      setPassTempo(null)
      setCounting(null)
    }
  }, [
    audio,
    clocked,
    rhythm,
    state.performance,
    rh,
    lh,
    staff,
    passage,
    tempo,
    upStep,
    upUntil,
    swing,
    metronome,
    clicks,
    espressivo,
    rubato,
    balance,
    finalGap,
    restBeats,
    restSilent,
    once,
    recording,
    passRequest,
  ])

  const followed = useRef<ReturnType<typeof startFollowing> | null>(null)
  const beginning = useRef<{ readonly key: Midi; readonly at: number }[]>([])
  const begins = useRef((key: Midi) => beginsFollowing(state, key))
  useLayoutEffect(() => {
    begins.current = (key) => beginsFollowing(state, key)
  }, [state])
  const followNote = useCallback((key: Midi, at: number) => {
    if (followed.current) followed.current.note(key, at)
    else if (begins.current(key)) beginning.current.push({ key, at })
  }, [])
  const alongside = useEffectEvent(() =>
    heardIn(
      accompanyAll.current
        ? state.mine
          ? audibleHands('both')
          : accompanyingHands(state.hands)
        : { rh: false, lh: false, staff: accompanyingHands(state.hands).staff },
      mixed.current,
    ),
  )
  const clicksAlong = useEffectEvent(() => metronome && clicks)
  const followFrom = useEffectEvent(() => ({
    voicing: setup.voicing,
    from: state.performance.beatGroups[state.beatGroup]?.tick ?? passage.from,
    practised: practisedBy(state),
    again: state.loop !== null,
  }))
  useEffect(() => {
    if (!following) return
    const started = startFollowing(
      audio,
      state.performance,
      {
        tempo,
        passage,
        gain,
        pan,
        heard: () => alongside(),
        clicking: () => clicksAlong(),
        ...followFrom(),
      },
      {
        reach: (beatGroup) => dispatch({ type: 'reach', beatGroup }),
        tempo: setPassTempo,
        end: () => ended(),
      },
    )
    followed.current = started
    for (const { key, at } of beginning.current.splice(0)) started.note(key, at)
    transport.current = started
    return () => {
      started.stop()
      followed.current = null
      if (transport.current === started) transport.current = null
      setPassTempo(null)
    }
  }, [
    audio,
    following,
    state.performance,
    state.hands,
    state.mine,
    passage,
    tempo,
    gain,
    pan,
    passRequest,
  ])

  const [heardBar, setHeardBar] = useState<PlayHandle | null>(null)
  const hearing = useSyncExternalStore(
    audio.onSounding,
    () => heardBar !== null && audio.isPlaying(heardBar),
  )
  const sample = useRef<PlayHandle | null>(null)
  const sampleAsked = useRef(0)
  const endSample = useCallback(() => {
    sampleAsked.current++
    if (sample.current && audio.isPlaying(sample.current)) audio.stop()
    sample.current = null
  }, [audio])

  const waiting = waitsForNotes(state.mode) && state.playing && !hearing
  const { arrival } = state
  const answered = state.outcome === 'correct'
  const rest = state.outcome === 'waiting' && state.expected.length === 0
  const due = useRef<number | null>(null)
  const accompany = useEffectEvent((): number => {
    const at = due.current ?? audio.now() + PLAY_DELAY
    const along = state.mine ? audibleHands('both') : accompanyingHands(state.hands)
    const hands = heardIn(
      accompanyAll.current ? along : { rh: false, lh: false, staff: along.staff },
      mixed.current,
    )
    audio.play(beatGroupSounds(state.performance, state.beatGroup, { tempo, hands }), at, gain, pan)
    if (answered) {
      due.current = null
      return CORRECT_PAUSE_MS
    }
    due.current = at + untilNextBeatGroup(state.performance, state.beatGroup, { tempo, swing })
    return Math.max(0, (due.current - PLAY_DELAY - audio.now()) * 1000)
  })
  useEffect(() => {
    if (!waiting || (!answered && !rest)) {
      due.current = null
      return
    }
    const timer = setTimeout(() => dispatch({ type: 'advance', arrival }), accompany())
    return () => clearTimeout(timer)
  }, [waiting, answered, rest, arrival, state.performance])

  const armed = useRef<number | null>(null)
  const playedAt = useRef<number | null>(null)
  const latency = useRef(setup.latency)
  useEffect(() => {
    latency.current = setup.latency
  }, [setup.latency])
  const steps = waiting && state.expected.length > 0
  useEffect(() => {
    armed.current = steps ? audio.now() : null
  }, [steps, state.arrival, audio])
  useEffect(() => {
    if (!answered || armed.current === null) return
    const at = playedAt.current ?? audio.now()
    if (at - armed.current > PAUSE_BEATS * (60 / tempo)) dispatch({ type: 'pause' })
    armed.current = null
  }, [answered, audio, tempo])

  const tapping = useRef(false)
  useLayoutEffect(() => {
    tapping.current = rhythm && state.playing
  })
  const tapAt = useCallback(
    (pageTime: number, device: string | null) => {
      if (!tapping.current) return
      const heardAt = audio.audioTimeAt(pageTime)
      const at = device === null ? heardAt : lessLatency(heardAt, device, latency.current)
      if (at < countsFrom.current) return
      taps.current.push(at)
      setRhythmRun(rhythmSoFar(onsets.current, taps.current, heardNow()))
    },
    [audio, heardNow],
  )

  useEffect(
    () =>
      midi?.onNote((event) => {
        if (!event.on) return
        endSample()
        tapAt(event.time, event.device)
        const at = lessLatency(audio.audioTimeAt(event.time), event.device, latency.current)
        playedAt.current = at
        followNote(event.midi, at)
        dispatch({ type: 'noteOn', midi: event.midi })
      }),
    [midi, audio, tapAt, followNote, endSample],
  )

  const src = recording?.recording.src
  useEffect(() => {
    if (src) audio.loadRecording(src)
  }, [audio, src])

  useEffect(
    () => () => {
      endSample()
      audio.stop()
    },
    [audio, endSample],
  )

  const move = (event: PracticeEvent) => {
    endSample()
    const moved = practiceReducer(state, event)
    dispatch(event)
    if (moved === state) return
    if (!state.playing) {
      const hands = heardIn(audibleHands(accompanyAll.current ? 'both' : moved.hands), mix)
      audio.play(
        beatGroupSounds(moved.performance, moved.beatGroup, { tempo, hands }),
        undefined,
        gain,
        pan,
      )
    } else if (followsClock(state.mode)) setPassRequest((request) => request + 1)
  }
  const asked = useRef(0)
  const begin = () => {
    endSample()
    void audio.unlock()
    setRhythmRun(null)
    const ask = ++asked.current
    const sampled = sampledSounds(state.performance)
    void Promise.all([audio.soundsReady(), audio.need(sampled)]).then(() => {
      if (asked.current === ask) dispatch({ type: 'play' })
    })
  }
  const actions = {
    play: begin,
    playFromStart() {
      dispatch({ type: 'jumpToBeatGroup', beatGroup: state.loop?.first ?? 0 })
      begin()
    },
    stop() {
      asked.current++
      endSample()
      if (waitsForNotes(state.mode)) audio.stop()
      dispatch({ type: 'stop' })
    },
    next: () => move({ type: 'next' }),
    prev: () => move({ type: 'prev' }),
    back: () => move({ type: 'back' }),
    jumpToBeatGroup: (beatGroup: number) => move({ type: 'jumpToBeatGroup', beatGroup }),
    turnBar(by: -1 | 1) {
      const groups = state.performance.beatGroups
      const bars = [...new Set(groups.map(({ bar }) => bar))]
      const bar = bars[bars.indexOf(groups[state.beatGroup]?.bar ?? 0) + by]
      if (bar === undefined) return
      move({ type: 'jumpToBeatGroup', beatGroup: groups.findIndex((each) => each.bar === bar) })
    },
    press: (key: Midi, device: string | null) => {
      endSample()
      const at = device === null ? audio.now() : lessLatency(audio.now(), device, latency.current)
      playedAt.current = at
      followNote(key, at)
      dispatch({ type: 'noteOn', midi: key })
    },
    tap: tapAt,
    hearBar() {
      endSample()
      if (hearing) return
      const ask = sampleAsked.current
      const bar = state.performance.beatGroups[state.beatGroup]?.bar ?? 0
      const { from, to } = loopTicks(state.performance, { first: bar, last: bar })
      const { sounds } = schedule(learnersMusic(state.performance, state.mine), {
        tempo,
        hands: practisedHands(state.mine ? 'both' : state.hands),
        fromTick: from,
        toTick: to,
        swing,
      })
      void audio.unlock()
      void Promise.all([audio.soundsReady(), audio.need(sounds)]).then(() => {
        if (sampleAsked.current !== ask) return
        audio.stop()
        armed.current = null
        sample.current = audio.play(
          sounds,
          audio.now() + PLAY_DELAY,
          mixGain(() => turnedUp(setup.mix)),
          pan,
        )
        setHeardBar(sample.current)
      })
    },
  }

  const clock = useCallback(() => transport.current?.tickAt(audio.now()) ?? null, [audio])

  const began = backTarget(state)
  return {
    state,
    backBar: began > 0 ? (state.performance.beatGroups[began]?.bar ?? null) : null,
    passTempo: clocked || following ? passTempo : null,
    clock: clocked || following ? clock : null,
    counting: clocked ? counting : null,
    rhythm: rhythm ? rhythmRun : null,
    hearing,
    ...actions,
  }
}
