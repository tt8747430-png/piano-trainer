import { describe, expect, it } from 'vitest'
import { readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { TICKS_PER_BEAT } from '@piano/music'
import { createEditorStore } from './store'
import { stemTickAt } from './stems'

const MUSIC: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  staves: [{ notes: 'E4/1 D4/1 C4/2' }],
}

it('turns two quarters into beamed eighths in one step, and one undo brings them back', () => {
  const store = createEditorStore(readDraft(MUSIC), () => undefined)
  const before = writeDraft(store.getState().draft).staves
  store.dispatch({
    type: 'beamAsEighths',
    layer: 'staff0',
    voice: 1,
    first: 0,
    last: TICKS_PER_BEAT,
  })
  const notes = store.getState().draft.staves[0]?.notes ?? []
  expect(notes.map((n) => [n.startTick, n.durationTicks, n.marks?.beam])).toEqual([
    [0, TICKS_PER_BEAT / 2, undefined],
    [TICKS_PER_BEAT / 2, TICKS_PER_BEAT / 2, 'join'],
    [2 * TICKS_PER_BEAT, 2 * TICKS_PER_BEAT, undefined],
  ])
  store.dispatch({ type: 'undo' })
  expect(writeDraft(store.getState().draft).staves).toEqual(before)
})

const UPPER = { layer: 'staff0', voice: 1 } as const

const twoVoices = (upper: string, lower: string) =>
  readDraft({ ...MUSIC, staves: [{ notes: `${upper} v2:${lower}` }] })

it('beams the dragged voice alone and leaves the other voice as it was', () => {
  const store = createEditorStore(
    twoVoices('E5/1 D5/1 C5/2', 'C4/1@1 v2:G3/1@2 v2:E4/2@3'),
    () => undefined,
  )
  const lower = () => (store.getState().draft.staves[0]?.notes ?? []).filter((n) => n.voice === 2)
  const before = lower()
  expect(before.length).toBeGreaterThan(0)
  store.dispatch({
    type: 'beamAsEighths',
    layer: 'staff0',
    voice: 1,
    first: 0,
    last: TICKS_PER_BEAT,
  })
  expect(lower()).toEqual(before)
  const upper = (store.getState().draft.staves[0]?.notes ?? []).filter((n) => n.voice !== 2)
  expect(upper.slice(0, 2).map((n) => [n.startTick, n.durationTicks, n.marks?.beam])).toEqual([
    [0, TICKS_PER_BEAT / 2, undefined],
    [TICKS_PER_BEAT / 2, TICKS_PER_BEAT / 2, 'join'],
  ])
})

it('takes the stem that starts at the beat, not a note held in another voice', () => {
  const draft = twoVoices('E5/1 D5/1 C5/.5 D5/.5 E5/.5 F5/.5', 'C4/4@1')
  expect(stemTickAt(draft, UPPER, 2.5 * TICKS_PER_BEAT)).toBe(2.5 * TICKS_PER_BEAT)
})

it('takes the start of the note whose tied half stands at the beat', () => {
  const draft = readDraft({ ...MUSIC, staves: [{ notes: 'E5/1.5 D5/2.5' }] })
  expect(stemTickAt(draft, UPPER, TICKS_PER_BEAT)).toBe(0)
  expect(stemTickAt(draft, UPPER, 2 * TICKS_PER_BEAT)).toBe(1.5 * TICKS_PER_BEAT)
})

describe('a beam slant and a beamlet side are one of two', () => {
  it.each([
    ['featherAccel', 'facc', 'featherRit', 'frit'],
    ['beamletLeft', 'bll', 'beamletRight', 'blr'],
  ] as const)(
    '%s (%s) gives way to %s (%s), and the same one again clears it',
    (one, code, other, otherCode) => {
      const store = createEditorStore(
        readDraft({ ...MUSIC, staves: [{ notes: `E5/1[${code},p] D5/1 C5/2` }] }),
        () => undefined,
      )
      const written = () => writeDraft(store.getState().draft).staves?.[0]?.notes
      store.dispatch({ type: 'place', tick: 0, layer: 'staff0' })
      store.dispatch({ type: 'flag', flag: other })
      expect(written()).toBe(`E5/1[${otherCode},p] D5/1 C5/2`)
      store.dispatch({ type: 'flag', flag: one })
      store.dispatch({ type: 'flag', flag: one })
      expect(written()).toBe('E5/1[p] D5/1 C5/2')
    },
  )
})
