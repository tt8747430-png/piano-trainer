import type { Midi } from '@/shared/lib/music'
import { gainVelocity, type NoteSound, type PedalSound } from '@/shared/lib/schedule'
import type { NoteOutput } from './types'

const AFTER_MS = 1

export interface MidiSoundOutput {
  render(sound: NoteSound | PedalSound, at: number): void
  stop(): void
}

const OFF_AHEAD_MS = 100
const OFF_EVERY_MS = 25

export function createMidiSoundOutput(
  output: NoteOutput,
  { pageTimeOf, pageNow }: { pageTimeOf: (audioTime: number) => number; pageNow: () => number },
): MidiSoundOutput {
  const sent = new Map<Midi, { on: number; off: number }>()
  const held = new Map<Midi, number>()
  let timer: ReturnType<typeof setInterval> | null = null
  let pedalled = false
  const sendDue = () => {
    const now = pageNow()
    const until = now + OFF_AHEAD_MS
    for (const [key, off] of held) {
      if (off > until) continue
      output.noteOff(key, off)
      held.delete(key)
    }
    for (const [key, { off }] of sent) if (off <= now) sent.delete(key)
    if (held.size === 0 && timer !== null) {
      clearInterval(timer)
      timer = null
    }
  }
  return {
    render(note, at) {
      const on = pageTimeOf(at)
      if (note.kind === 'pedal') {
        output.sustain(note.down, on)
        pedalled = note.down
        return
      }
      const off = Math.max(pageTimeOf(at + (note.held ?? note.duration)), on + AFTER_MS)
      const last = held.get(note.midi)
      if (last !== undefined) output.noteOff(note.midi, Math.min(last, Math.max(on - AFTER_MS, 0)))
      output.noteOn(note.midi, gainVelocity(note.velocity), on)
      held.set(note.midi, off)
      const before = sent.get(note.midi)
      sent.set(note.midi, {
        on: Math.max(before?.on ?? on, on),
        off: Math.max(before?.off ?? off, off),
      })
      sendDue()
      if (held.size > 0) timer ??= setInterval(sendDue, OFF_EVERY_MS)
    },
    stop() {
      const now = pageNow()
      output.clear()
      held.clear()
      if (timer !== null) clearInterval(timer)
      timer = null
      for (const [key, { on, off }] of sent) {
        if (off <= now) continue
        output.noteOff(key, now)
        if (on >= now) output.noteOff(key, on + AFTER_MS)
      }
      sent.clear()
      if (pedalled) output.sustain(false, now)
      pedalled = false
    },
  }
}
