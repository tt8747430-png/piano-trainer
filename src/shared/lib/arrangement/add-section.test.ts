import { expect, it } from 'vitest'
import { addSection, emptySheet } from '.'

it('goes on from a verse with a chorus, and from a chorus with a verse', () => {
  const sheet = addSection(addSection(emptySheet()))
  expect(sheet.sections.map((section) => section.kind)).toEqual(['verse', 'chorus', 'verse'])
})
