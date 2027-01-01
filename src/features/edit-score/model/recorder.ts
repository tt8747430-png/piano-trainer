import { LONGEST_TAKE_MS, type Played } from '@/entities/take'
import { PLAY_DELAY, type AudioOutput } from '@/shared/api/audio'
import type { MidiPort } from '@/shared/api/midi'
import { lessLatency, type Latencies } from '@/shared/lib'
import { recorderClicks, type ClickPlan, type NoteSound } from '@/shared/lib/schedule'
import { isKept, takeOf, type Heard } from './take-of'

const FOLLOW_INTERVAL_MS = 25

export interface Along {
  readonly click: boolean
  readonly tune: boolean
}

export interface RecorderPlan extends Omit<ClickPlan, 'longest' | 'click'> {
  readonly countIn?: number
  readonly room: number
  readonly tune: readonly NoteSound[]
  readonly along: Along
}

export interface RecorderSession {
  readonly stop: () => void
  readonly along: (along: Along) => void
  readonly elapsed: () => number
}

const EARLY = 1e-6

export type RecorderProgress =
  | { readonly stage: 'waiting' }
  | { readonly stage: 'counting'; readonly beat: number }
  | { readonly stage: 'recording'; readonly bar: number; readonly seconds: number }

interface RecorderEvents {
  readonly progress: (progress: RecorderProgress) => void
  readonly ended: (played: Played | null) => void
}

function sameProgress(a: RecorderProgress | null, b: RecorderProgress): boolean {
  if (a?.stage === 'waiting' && b.stage === 'waiting') return true
  if (a?.stage === 'counting' && b.stage === 'counting') return a.beat === b.beat
  if (a?.stage === 'recording' && b.stage === 'recording') {
    return a.bar === b.bar && a.seconds === b.seconds
  }
  return false
}

export function startRecorder(
  audio: Pick<AudioOutput, 'now' | 'audioTimeAt' | 'play' | 'stop'>,
  midi: MidiPort,
  plan: RecorderPlan,
  on: RecorderEvents,
  latency: Latencies,
): RecorderSession {
  const longest = LONGEST_TAKE_MS / 1000
  const clicks = recorderClicks({ ...plan, click: true, longest })
  let along = plan.along
  audio.stop()
  const waits = (plan.countIn ?? 1) <= 0
  let start = waits ? Infinity : audio.now() + PLAY_DELAY
  let downbeat = start + clicks.downbeat
  const timing = () => ({ downbeat, tempo: plan.tempo, barLines: clicks.barStarts })
  const beat = 60 / plan.tempo
  const heardNow = () => audio.audioTimeAt(performance.now())
  const accompany = (from: number) => {
    const counted = clicks.sounds.filter(
      (click) =>
        start + click.at >= from - EARLY && (along.click || click.at < clicks.downbeat - EARLY),
    )
    if (counted.length > 0) audio.play(counted, start)
    const tune = along.tune ? plan.tune.filter((note) => downbeat + note.at >= from - EARLY) : []
    if (tune.length > 0) audio.play(tune, downbeat)
  }
  if (!waits) accompany(start)

  const heard: Heard[] = []
  let struck = 0
  let reported: RecorderProgress | null = null
  let stopped = false

  const stop = () => {
    if (stopped) return
    stopped = true
    clearInterval(timer)
    stopNotes()
    stopPedal()
    audio.stop()
    const at = Math.min(heardNow(), downbeat + longest)
    on.ended(at > downbeat ? takeOf(heard, { ...timing(), stop: at }) : null)
  }

  const played = (time: number) => audio.audioTimeAt(time)
  const stopNotes = midi.onNote((event) => {
    const at = lessLatency(played(event.time), event.device, latency)
    if (start === Infinity) {
      if (!event.on) return
      start = at
      downbeat = at
      accompany(audio.now() + PLAY_DELAY)
    }
    heard.push({ kind: 'note', midi: event.midi, on: event.on, velocity: event.velocity, at })
    if (event.on && isKept(event.midi, at, timing()) && ++struck >= plan.room) stop()
  })
  for (const pedal of midi.pedalsDown())
    heard.push({ kind: 'pedal', pedal, down: true, at: heardNow() })
  const stopPedal = midi.onPedal((event) => {
    heard.push({
      kind: 'pedal',
      pedal: event.pedal,
      down: midi.pedalsDown().has(event.pedal),
      at: lessLatency(played(event.time), event.device, latency),
    })
  })

  const follow = () => {
    if (start === Infinity) {
      if (reported === null) on.progress((reported = { stage: 'waiting' }))
      return
    }
    const now = heardNow()
    const elapsed = now - downbeat
    if (elapsed >= longest) {
      stop()
      return
    }
    const progress: RecorderProgress =
      elapsed < 0
        ? { stage: 'counting', beat: Math.max(1, Math.floor((now - start) / beat) + 1) }
        : {
            stage: 'recording',
            bar: clicks.barStarts.findLastIndex((barStart) => barStart <= elapsed),
            seconds: Math.floor(elapsed),
          }
    if (sameProgress(reported, progress)) return
    reported = progress
    on.progress(progress)
  }
  const timer = setInterval(follow, FOLLOW_INTERVAL_MS)

  return {
    stop,
    elapsed: () => (start === Infinity ? 0 : Math.max(0, heardNow() - downbeat)),
    along: (next) => {
      if (stopped || (next.click === along.click && next.tune === along.tune)) return
      along = next
      if (start === Infinity) return
      audio.stop()
      accompany(audio.now() + PLAY_DELAY)
    },
  }
}
