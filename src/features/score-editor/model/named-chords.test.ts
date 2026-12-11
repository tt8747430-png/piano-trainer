import { describe, expect, it } from 'vitest'
import { draftOf, form } from '../testing/test-draft'
import { nameChords } from './named-chords'

describe('chord symbols from the notes', () => {
  const written = draftOf({
    sections: [{ kind: 'verse', lines: ['C G F'] }],
    hands: { rh: 'C4+E4+G4/4 | C4+E4+G4/4 | F4+A4+C5/4', lh: 'C3/4 | C3/4 | F3/4' },
  })
  const held = {
    ...written,
    sections: written.sections.map((section) => ({
      ...section,
      lines: section.lines.map((line) => line.map((bar) => ({ ...bar, chords: [] }))),
    })),
  }

  it('names a chord where it changes, once while it is held', () => {
    expect(form(nameChords(held, { from: 0, to: 2 }))).toEqual([[['C@0', '', 'F@0']]])
  })

  it('names it again in every bar when asked, as Dorico’s Every bar', () => {
    expect(form(nameChords(held, { from: 0, to: 2 }, true))).toEqual([[['C@0', 'C@0', 'F@0']]])
  })
})
