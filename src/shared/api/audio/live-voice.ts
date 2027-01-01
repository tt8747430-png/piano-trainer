import type { Midi } from '@piano/music'
import {
  damp,
  QUIET_DAMPER,
  velocityGain,
  type Damper,
  type DamperEvent,
  type PedalKind,
} from '@/shared/lib/schedule'

interface LiveVoice {
  press(key: Midi, velocity: number): void
  release(key: Midi): void
  pedal(pedal: PedalKind, down: boolean): void
  letGo(): void
}

interface LiveRender {
  strike(key: Midi, gain: number, soft: boolean): void
  silence(key: Midi): void
  changed(damper: Damper): void
}

export function createLiveVoice(render: LiveRender): LiveVoice {
  let damper = QUIET_DAMPER
  const holds = new Map<Midi, number>()
  const pedalHolds = new Map<PedalKind, number>()

  const apply = (event: DamperEvent) => {
    const next = damp(damper, event)
    damper = next.damper
    for (const key of next.stopped) render.silence(key)
  }

  return {
    press(key, velocity) {
      holds.set(key, (holds.get(key) ?? 0) + 1)
      if (damper.sounding.has(key)) render.silence(key)
      apply({ kind: 'press', midi: key })
      render.strike(key, velocityGain(velocity), damper.pedals.soft)
      render.changed(damper)
    },
    release(key) {
      const held = (holds.get(key) ?? 0) - 1
      if (held > 0) {
        holds.set(key, held)
        return
      }
      holds.delete(key)
      apply({ kind: 'release', midi: key })
      render.changed(damper)
    },
    pedal(pedal, down) {
      const before = pedalHolds.get(pedal) ?? 0
      const after = down ? before + 1 : Math.max(0, before - 1)
      pedalHolds.set(pedal, after)
      if (before > 0 === after > 0) return
      apply({ kind: 'pedal', pedal, down })
      render.changed(damper)
    },
    letGo() {
      for (const key of holds.keys()) apply({ kind: 'release', midi: key })
      for (const [pedal, held] of pedalHolds)
        if (held > 0) apply({ kind: 'pedal', pedal, down: false })
      holds.clear()
      pedalHolds.clear()
      render.changed(damper)
    },
  }
}
