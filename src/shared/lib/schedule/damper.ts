import type { Midi } from '@/shared/lib/music'

export type PedalKind = 'sustain' | 'soft' | 'sostenuto'

export const SOFT_GAIN = 2 / 3

export interface Damper {
  readonly held: ReadonlySet<Midi>
  readonly sounding: ReadonlySet<Midi>
  readonly pedals: Readonly<Record<PedalKind, boolean>>
  readonly caught: ReadonlySet<Midi>
}

export type DamperEvent =
  | { readonly kind: 'press' | 'release'; readonly midi: Midi }
  | { readonly kind: 'pedal'; readonly pedal: PedalKind; readonly down: boolean }

const NO_KEYS: ReadonlySet<Midi> = new Set()

export const QUIET_DAMPER: Damper = {
  held: NO_KEYS,
  sounding: NO_KEYS,
  pedals: { sustain: false, soft: false, sostenuto: false },
  caught: NO_KEYS,
}

const withKey = (keys: ReadonlySet<Midi>, key: Midi): ReadonlySet<Midi> =>
  keys.has(key) ? keys : new Set(keys).add(key)

function stopping(damper: Damper, stops: (key: Midi) => boolean) {
  const stopped = [...damper.sounding].filter(stops)
  if (stopped.length === 0) return { sounding: damper.sounding, stopped }
  return { sounding: new Set([...damper.sounding].filter((key) => !stops(key))), stopped }
}

interface Damped {
  damper: Damper
  stopped: Midi[]
}

function pressed(damper: Damper, key: Midi): Damped {
  const held = withKey(damper.held, key)
  const sounding = withKey(damper.sounding, key)
  return { damper: { ...damper, held, sounding }, stopped: [] }
}

function released(damper: Damper, key: Midi): Damped {
  if (!damper.held.has(key)) return { damper, stopped: [] }
  const held = new Set(damper.held)
  held.delete(key)
  const rings = damper.pedals.sustain || damper.caught.has(key)
  const { sounding, stopped } = stopping(damper, (sounded) => sounded === key && !rings)
  return { damper: { ...damper, held, sounding }, stopped }
}

function pedalled(damper: Damper, pedal: PedalKind, down: boolean): Damped {
  if (damper.pedals[pedal] === down) return { damper, stopped: [] }
  const changed = { ...damper, pedals: { ...damper.pedals, [pedal]: down } }
  if (pedal === 'soft' || (pedal === 'sustain' && down)) return { damper: changed, stopped: [] }
  if (pedal === 'sostenuto' && down)
    return {
      damper: { ...changed, caught: damper.pedals.sustain ? damper.sounding : damper.held },
      stopped: [],
    }
  const { sounding, stopped } =
    pedal === 'sostenuto'
      ? stopping(
          damper,
          (key) => damper.caught.has(key) && !damper.held.has(key) && !damper.pedals.sustain,
        )
      : stopping(damper, (key) => !damper.held.has(key) && !damper.caught.has(key))
  return {
    damper: { ...changed, sounding, caught: pedal === 'sostenuto' ? NO_KEYS : damper.caught },
    stopped,
  }
}

export function damp(damper: Damper, event: DamperEvent): Damped {
  if (event.kind === 'pedal') return pedalled(damper, event.pedal, event.down)
  return event.kind === 'press' ? pressed(damper, event.midi) : released(damper, event.midi)
}
