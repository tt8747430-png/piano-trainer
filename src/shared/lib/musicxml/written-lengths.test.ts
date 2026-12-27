import { describe, expect, it } from 'vitest'
import { readMusicXml } from './read'

const NAMES: Readonly<Record<number, string>> = { 1: 'eighth', 2: 'quarter', 4: 'half' }

const bar = (...lengths: readonly (number | readonly [number, 'start' | 'stop'])[]) =>
  readMusicXml(`<?xml version="1.0"?><score-partwise version="4.0">
  <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
  <part id="P1"><measure number="1"><attributes><divisions>2</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes>
  ${lengths
    .map((each) => {
      const [length, tie] = typeof each === 'number' ? [each, undefined] : each
      return `<note><pitch><step>C</step><octave>5</octave></pitch><duration>${length}</duration>${tie ? `<tie type="${tie}"/>` : ''}<type>${NAMES[length] ?? ''}</type></note>`
    })
    .join('')}</measure></part>
</score-partwise>`).notes.map((note) => note.marks?.forced ?? false)

describe('a note written as one value in the file', () => {
  it('stays one note where the beats would split it', () => {
    expect(bar(2, 4, 1, 1)).toEqual([false, true, false, false])
    expect(bar(1, 2, 2, 2, 1)).toEqual([false, false, true, false, false])
  })

  it('is left to the usual rules where they write it as one note too', () => {
    expect(bar(4, 4)).toEqual([false, false])
    expect(bar(2, 4, 2)).toEqual([false, false, false])
  })

  it('is left to the usual rules where the file ties it', () => {
    expect(bar(2, [2, 'start'], [2, 'stop'], 2)).toEqual([false, false, false])
  })
})
