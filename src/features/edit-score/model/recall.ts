import { LONGEST_TAKE_MS, type Played } from '@/entities/take'
import type { AudioOutput } from '@/shared/api/audio'
import type { MidiPort } from '@/shared/api/midi'
import { recorderClicks, type PedalKind } from '@/shared/lib/schedule'
import type { RecorderPlan } from './recorder'
import { takeOf, type Heard } from './take-of'

const RECALL_PAUSE_S = 6

export interface Recall {
  readonly take: (plan: RecorderPlan) => Played | null
  readonly forget: () => void
  readonly stop: () => void
}

function lastPhrase(heard: readonly Heard[]): Heard[] {
  const down = new Set<number>()
  let lastUp = -Infinity
  let from = 0
  heard.forEach((event, index) => {
    if (event.kind !== 'note') return
    if (event.on) {
      if (down.size === 0 && event.at - lastUp >= RECALL_PAUSE_S) from = index
      down.add(event.midi)
    } else {
      down.delete(event.midi)
      if (down.size === 0) lastUp = event.at
    }
  })
  const pedals = new Map<PedalKind, Heard>()
  for (const event of heard.slice(0, from)) {
    if (event.kind !== 'pedal') continue
    if (!event.down) pedals.delete(event.pedal)
    else if (!pedals.has(event.pedal)) pedals.set(event.pedal, event)
  }
  return [...pedals.values(), ...heard.slice(from)]
}

export function startRecall(
  audio: Pick<AudioOutput, 'audioTimeAt'>,
  midi: Pick<MidiPort, 'onNote' | 'onPedal' | 'pedalsDown'>,
): Recall {
  let heard: Heard[] = []
  const longest = LONGEST_TAKE_MS / 1000
  const kept = (event: Heard) => {
    heard.push(event)
    const since = event.at - longest
    if (heard[0] && heard[0].at < since) heard = heard.filter((each) => each.at >= since)
  }
  const stopNotes = midi.onNote((event) =>
    kept({
      kind: 'note',
      midi: event.midi,
      on: event.on,
      velocity: event.velocity,
      at: audio.audioTimeAt(event.time),
    }),
  )
  const stopPedal = midi.onPedal((event) =>
    kept({
      kind: 'pedal',
      pedal: event.pedal,
      down: midi.pedalsDown().has(event.pedal),
      at: audio.audioTimeAt(event.time),
    }),
  )
  const take = (plan: RecorderPlan): Played | null => {
    const phrase = lastPhrase(heard)
    const first = phrase.find((event) => event.kind === 'note' && event.on)
    if (!first) return null
    const clicks = recorderClicks({ ...plan, click: true, longest })
    const stop = Math.max(...phrase.map((event) => event.at)) + 60 / plan.tempo
    return takeOf(phrase, {
      downbeat: first.at,
      stop,
      tempo: plan.tempo,
      barLines: clicks.barStarts,
    })
  }
  return {
    take,
    forget: () => {
      heard = []
    },
    stop: () => {
      stopNotes()
      stopPedal()
    },
  }
}
