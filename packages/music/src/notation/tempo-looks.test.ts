import { expect, it } from 'vitest'
import { note, TICKS_PER_BEAT, unitNote, type TempoLook } from '@piano/music'
import { scoreToMei } from './mei'
import { notate } from './notate'

const printed = (tempoLook: TempoLook) => {
  const score = notate({
    key: { tonic: note('C'), minor: false },
    meter: '4/4',
    tempoText: 'Calm',
    bars: [
      { startTick: 0, beats: 4, tempo: 90 },
      {
        startTick: 4 * TICKS_PER_BEAT,
        beats: 4,
        tempoChanges: [{ tempo: 60, to: 66, unit: '1', bracketed: true }],
      },
    ],
    notes: [],
    chords: [],
  })
  return scoreToMei(score, { tempoLook })
    .replaceAll(/<[^>]+>/g, '')
    .replaceAll('\u00a0', ' ')
}

const MARK = `${unitNote('4')} = 90`

it.each([
  ['mark', `Calm ${MARK}`],
  ['approx', `Calm c. ${MARK}`],
  ['bracketed', `Calm (${MARK})`],
] as const)('prints the opening tempo as %s', (look, text) => {
  expect(printed(look)).toContain(text)
})

it('prints the opening words alone, or nothing at all', () => {
  expect(printed('words')).toContain('Calm')
  expect(printed('words')).not.toContain(MARK)
  expect(printed('hidden')).not.toContain('Calm')
})

it('prints a later tempo as a range in brackets with its own note value', () => {
  expect(printed('mark')).toContain(`(${unitNote('1')} = 60–66)`)
})
