import { expect, it } from 'vitest'
import { attachmentBox } from './field-place'

const column = { left: 40, right: 50, top: 100, bottom: 130 }
const layout = {
  measures: [],
  onsets: [
    { tick: 0, x: 45 },
    { tick: 960, x: 90 },
  ],
  staves: { treble: { top: 90, bottom: 122 }, bass: { top: 190, bottom: 222 } },
  columns: [{ ...column, staff: 'bass', tick: 0, voice: 1 }],
} satisfies Parameters<typeof attachmentBox>[0]

it('ties a mark to the note at its beat, on another staff when its own has none', () => {
  expect(attachmentBox(layout, 'bass', 0)).toMatchObject(column)
  expect(attachmentBox(layout, 'treble', 0)).toMatchObject(column)
})

it('ties a mark on an empty beat to its place on the staff', () => {
  expect(attachmentBox(layout, 'treble', 960)).toMatchObject({ top: 90, bottom: 122 })
})
