import { describe, expect, it } from 'vitest'
import { readChart, sheetChart, sheetToText, textToSheet } from './chord-sheet-text'
import { sheetNamed } from './testing'

describe('a chord sheet written as one line of text', () => {
  it.each([
    'C 4/4; verse: C | Am:2 F:2 | G7',
    'B♭m 6/8; verse: B♭m:1 E♭m:1 | F7',
    'D dorian 3/4; verse: Dm | G:2 Am:1',
    'open 4/4; verse: C',
    'C 4/4; intro i1: C; verse x2 v3 mAB fill: F | D/C7; ending e2: C/G',
    'G 12/8; verse m-B break: G',
  ])('%s is read and written back the same', (text) => {
    expect(sheetToText(sheetNamed(text))).toBe(text)
  })

  it.each([
    ['c; verse: C', 'C 4/4; verse: C'],
    ['C 5/4; verse: C', 'C 4/4; verse: C'],
    ['C 4/4; verse: C:2 G:2 Am F:2 G:2', 'C 4/4; verse: C:2 G:2 | Am | F:2 G:2'],
    ['C 4/4; verse x99 v9: C:12', 'C 4/4; verse x8: C:8'],
    ['C 4/4; verse: C H7 | G', 'C 4/4; verse: C | G'],
  ])('%s is read as %s', (text, read) => {
    expect(sheetToText(sheetNamed(text))).toBe(read)
  })

  it.each(['', 'C 4/4', 'H 4/4; verse: C', 'C 4/4; nowhere: C'])('%j is no sheet', (text) => {
    expect(textToSheet(text)).toBeNull()
  })
})

describe('a chord chart to share', () => {
  const title = 'Evening'
  const sectionName = (kind: string) => (kind === 'verse' ? 'Couplet' : 'Refrain')
  const chart = [
    'Evening',
    'D dorian · 4/4 · 96 BPM',
    'Couplet\n| Dm | G:2 C:2 | Dm | Am |\n| Dm |',
    'Refrain ×2\n| F | C |\n',
  ].join('\n\n')
  const text = 'D dorian 4/4; verse: Dm | G:2 C:2 | Dm | Am | Dm; chorus x2: F | C'

  it('is written four bars to a line under each section', () => {
    expect(sheetChart(sheetNamed(text), { title, tempo: 96 }, sectionName)).toBe(chart)
  })

  it('is read back with its title and tempo', () => {
    const read = readChart(chart, (name) => (name === 'Couplet' ? 'verse' : 'chorus'))
    expect(read && { ...read, sheet: sheetToText(read.sheet) }).toEqual({
      title,
      tempo: 96,
      sheet: text,
    })
  })

  it('is read without a heading as C major in 4/4', () => {
    const read = readChart('| C | G |', () => null)
    expect(read && { ...read, sheet: sheetToText(read.sheet) }).toEqual({
      title: null,
      tempo: null,
      sheet: 'C 4/4; verse: C | G',
    })
  })

  it('is nothing where no bar is written', () => {
    expect(readChart('Evening\n\nC · 4/4', () => null)).toBeNull()
  })
})
