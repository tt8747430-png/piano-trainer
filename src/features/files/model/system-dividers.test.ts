import { expect, it } from 'vitest'
import type { PieceMusic } from '@/entities/piece'
import { musicXmlOf, type SongFileNames } from './music-xml-of'
import { pageSetup } from './page-setup'

const NAMES: SongFileNames = { title: 'Two', headings: [], staffNames: [], piano: 'Piano' }
const SONG: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  hands: { rh: 'C5/4', lh: 'C3/4' },
}

it.each([
  ['left', 'yes', 'no'],
  ['both', 'yes', 'yes'],
] as const)('takes dividers %s to print and to MusicXML', (systemDividers, left, right) => {
  expect(pageSetup({ systemDividers }, undefined).systemDividers).toBe(systemDividers)
  expect(musicXmlOf({ ...SONG, layouts: { score: { systemDividers } } }, NAMES)).toContain(
    `<left-divider print-object="${left}"/><right-divider print-object="${right}"/>`,
  )
})

it('draws none unless the layout asks', () => {
  expect(pageSetup(undefined, undefined).systemDividers).toBe('none')
  expect(musicXmlOf(SONG, NAMES)).not.toContain('system-dividers')
})
