import type { Performance } from '@/shared/lib/arrangement'
import { C_MAJOR, parseNoteInOctave, TICKS_PER_BEAT, type Hand } from '@/shared/lib/music'
import { exercisePerformance } from './performance'

export function tappedLine(text: string, beats = 4): Performance {
  const notes = text.split(' ').map((each) => {
    const [name = '', at = '0', hand = 'rh'] = each.split(/[@/]/)
    const read = parseNoteInOctave(name)
    if (!read) throw new Error(`not a note: ${name}`)
    const side: Hand = hand === 'lh' ? 'lh' : 'rh'
    return {
      midi: read.midi,
      spelled: read.note,
      hand: side,
      startTick: Number(at) * TICKS_PER_BEAT,
      durationTicks: TICKS_PER_BEAT,
    }
  })
  return exercisePerformance({ key: C_MAJOR, notes, harmony: [], beats })
}
