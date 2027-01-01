import {
  playedBy,
  fullPlayback,
  widenedLevel,
  type Performance,
  type PerformanceNote,
  isStruck,
} from '@piano/music/arrangement'
import {
  GM_PROGRAMS,
  beatIsDotted,
  keySignature,
  meterBeats,
  TICKS_PER_BEAT,
  timeSignature,
  type Meter,
  type PitchedInstrument,
  type Tick,
} from '@piano/music'
import {
  MIDI_DIVISION,
  noteEvents,
  standardMidiFile,
  type MidiNote,
  type TimedMidiEvent,
} from '@/shared/lib/standard-midi-file'
import { checkedTempo } from './grid'
import { heldShare, loudness, stressOf } from './marks'
import { placement } from './schedule'
import { pedalSpans } from './pedal-marks'
import { tempoSteps } from './tempo-marks'
import { gainVelocity } from './velocity'

const PEDAL_CONTROLLERS = [
  [64, undefined],
  [66, 'sostenuto'],
  [67, 'una-corda'],
] as const
const RIGHT_CHANNEL = 0
const LEFT_CHANNEL = 1
const DRUMS = 9
const LAST_CHANNEL = 15

export interface PartNames {
  readonly staff: (place: number) => string
  readonly rh: string
  readonly lh: string
}

export interface PerformanceMidiOptions {
  readonly tempo: number
  readonly title: string
  readonly names: PartNames
  readonly lead?: number
}

interface Part {
  readonly name: string
  readonly channel: number
  readonly notes: readonly number[]
  readonly pedal: boolean
}

function staffChannel(place: number): number {
  const channel = LEFT_CHANNEL + 1 + place
  return Math.min(LAST_CHANNEL, channel >= DRUMS ? channel + 1 : channel)
}

function partsOf(performance: Performance, names: PartNames): Part[] {
  const playing = (part: (n: PerformanceNote) => boolean) =>
    performance.notes.flatMap((n, i) => (part(n) ? [i] : []))
  const staves = performance.notes.reduce(
    (most, n) => (n.hand === 'staff' ? Math.max(most, (n.staff ?? 0) + 1) : most),
    performance.staves?.length ?? 0,
  )
  return [
    ...Array.from({ length: staves }, (_, place) => place).flatMap((place) =>
      performance.staves?.[place]?.extra
        ? []
        : [
            {
              name: names.staff(place),
              channel: staffChannel(place),
              notes: playing((n) => playedBy(n) === 'staff' && (n.staff ?? 0) === place),
              pedal: false,
            },
          ],
    ),
    {
      name: names.rh,
      channel: RIGHT_CHANNEL,
      notes: playing((n) => playedBy(n) === 'rh'),
      pedal: true,
    },
    {
      name: names.lh,
      channel: LEFT_CHANNEL,
      notes: playing((n) => playedBy(n) === 'lh'),
      pedal: true,
    },
  ]
}

function writtenTime(beats: number, meter: Meter) {
  const sixteenths = beatIsDotted(meter) ? 6 : 4
  return timeSignature(Math.max(1, Math.round(beats * sixteenths)) / sixteenths, meter)
}

export function performanceMidi(
  performance: Performance,
  options: PerformanceMidiOptions,
): Uint8Array<ArrayBuffer> {
  const tempo = checkedTempo(options.tempo)
  const click = beatIsDotted(performance.meter) ? 1.5 : 1
  const marked = performance.timing ?? performance.notes
  const steps = tempoSteps(marked, performance.bars)
  const first = tempo * (steps[0]?.factor ?? 1) * click
  const lead = Math.round(((options.lead ?? 0) * first * MIDI_DIVISION) / 60)
  const fileTick = (tick: Tick) =>
    lead + Math.round((tick * MIDI_DIVISION * click) / TICKS_PER_BEAT)
  const markTick = (tick: Tick) => (tick === 0 ? 0 : fileTick(tick))
  const end = fileTick(performance.totalTicks)

  const signatures: TimedMidiEvent[] = []
  for (const bar of performance.bars) {
    const meter = bar.meter ?? performance.meter
    const { count, unit } = writtenTime(bar.beats, meter)
    const last = signatures.at(-1)
    if (last?.kind === 'time' && last.count === count && last.unit === unit) continue
    const beat = ((meterBeats(meter)[0] ?? TICKS_PER_BEAT) / TICKS_PER_BEAT) * click
    signatures.push({ tick: markTick(bar.startTick), kind: 'time', count, unit, click: beat })
  }
  const keys: TimedMidiEvent[] = []
  for (const bar of performance.bars) {
    const key = bar.key ?? performance.key
    const fifths = keySignature(key)
    const last = keys.at(-1)
    if (key.open || Math.abs(fifths) > 7) continue
    if (last?.kind === 'key' && last.fifths === fifths && last.minor === key.minor) continue
    keys.push({ tick: markTick(bar.startTick), kind: 'key', fifths, minor: key.minor })
  }
  const music: TimedMidiEvent[] = [
    { tick: 0, kind: 'name', text: options.title },
    ...signatures,
    ...keys,
    ...steps.map((step): TimedMidiEvent => ({
      tick: markTick(step.tick),
      kind: 'tempo',
      quarters: tempo * step.factor * click,
    })),
  ]

  const playback = fullPlayback(performance.playback)
  const levels = loudness(performance.notes, performance.spans, performance.rests).map((level) =>
    widenedLevel(level, playback),
  )
  const placed = placement(performance, undefined, tempo)
  const heldOff = (n: PerformanceNote) => {
    const on = fileTick(placed(n.startTick))
    const written = fileTick(
      placed(Math.min(n.heldUntil ?? n.startTick + n.durationTicks, performance.totalTicks)),
    )
    return on + Math.max(1, Math.round((written - on) * heldShare(n.marks, playback)))
  }
  const notesOf = (part: Part): MidiNote[] => {
    const struck = new Map<string, MidiNote>()
    for (const i of part.notes) {
      const n = performance.notes[i]
      if (!n || n.marks?.slash || n.marks?.mute || !isStruck(n)) continue
      const note: MidiNote = {
        key: n.midi,
        on: fileTick(placed(n.startTick)),
        off: heldOff(n),
        velocity: gainVelocity(n.velocity * (levels[i] ?? 1) * stressOf(n.marks, playback)),
      }
      const place = `${note.key} ${note.on}`
      const there = struck.get(place)
      struck.set(
        place,
        there
          ? {
              ...there,
              off: Math.max(there.off, note.off),
              velocity: Math.max(there.velocity, note.velocity),
            }
          : note,
      )
    }
    return [...struck.values()]
  }
  const programs = (part: Part): TimedMidiEvent[] => {
    const changes: TimedMidiEvent[] = []
    let sounding: PitchedInstrument = 'piano'
    part.notes.forEach((i, at) => {
      const n = performance.notes[i]
      const instrument = n?.instrument ?? 'piano'
      if (!n || instrument === sounding) return
      sounding = instrument
      changes.push({
        tick: at === 0 ? 0 : fileTick(placed(n.startTick)),
        kind: 'program',
        channel: part.channel,
        program: GM_PROGRAMS[instrument],
      })
    })
    return changes
  }
  const pedal = (channel: number): TimedMidiEvent[] =>
    PEDAL_CONTROLLERS.flatMap(([controller, side]) =>
      pedalSpans(performance.pedal, side).flatMap(({ from, to, level }): TimedMidiEvent[] => {
        const control = { kind: 'control', channel, controller } as const
        return [
          { ...control, tick: fileTick(from), value: Math.round(127 * (level ?? 1)) },
          { ...control, tick: fileTick(Math.min(to, performance.totalTicks)), value: 0 },
        ]
      }),
    )

  return standardMidiFile([
    { events: music, end },
    ...partsOf(performance, options.names).map((part) => ({
      events: [
        { tick: 0, kind: 'name', text: part.name } satisfies TimedMidiEvent,
        ...programs(part),
        ...noteEvents(notesOf(part), part.channel),
        ...(part.pedal ? pedal(part.channel) : []),
      ],
      end,
    })),
  ])
}
