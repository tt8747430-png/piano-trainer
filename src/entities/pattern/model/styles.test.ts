import { afterEach, describe, expect, it } from 'vitest'
import { keepContent } from '@/shared/api/content'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import { isRecord } from '@/shared/lib'
import { catalogPatternItems } from './book'
import { defaultStyleId, styleBook, styleVariations, variationParts } from './styles'

describe('styleBook', () => {
  const book = styleBook(catalogPatternItems())
  const band = book.families.filter(({ family }) => family !== 'patterns')

  it('lists the band styles in the order their rows give', () => {
    const ids = book.styles.flatMap(({ id, family }) => (family === 'patterns' ? [] : [id]))
    expect(ids).toStrictEqual(['pop-1', 'slow-blues', 'waltz'])
  })

  it('groups the styles by family in the families’ own order', () => {
    expect(band.map(({ family, styles }) => [family, styles.map(({ id }) => id)])).toStrictEqual([
      ['pop', ['pop-1']],
      ['blues', ['slow-blues']],
      ['classical', ['waltz']],
    ])
  })

  it('reads what a row leaves out as the band’s defaults', () => {
    const pop = book.get('pop-1')
    expect(pop).toMatchObject({ meter: '4/4', swing: false, bass: 'bassElectric', kit: 'sticks' })
    expect(pop).toMatchObject({ hasBass: true, hasDrums: true })
    expect(book.get('waltz')).toMatchObject({ meter: '3/4', hasBass: false, hasDrums: false })
    expect(book.get('slow-blues')).toMatchObject({ swing: true, bass: 'bassUpright' })
  })

  it('plays each variation’s parts, its fill and its crash', () => {
    const pop = book.get('pop-1')
    expect(styleVariations(pop)).toStrictEqual([1, 2])
    const first = variationParts(pop, 1)
    expect(first.bass?.steps).toBe(16)
    expect(first.drums?.kick?.slice(0, 2)).toStrictEqual([1, 0])
    expect(first.fill?.drums?.snare?.[4]).toBe(1)
    expect(first.crash).toBeUndefined()
    expect(variationParts(pop, 2).crash).toBe(true)
    expect(variationParts(book.get('slow-blues'), 1).fill?.bass?.steps).toBe(16)
  })

  it('falls back to the default style for an id it does not know', () => {
    expect(book.get('gone').id).toBe('pop-1')
  })

  it('takes the style of the lowest order as the default', () => {
    expect(defaultStyleId()).toBe('pop-1')
  })
})

describe('a style whose figure this version cannot read', () => {
  afterEach(() => keepContent([]))

  it('is left out, and the others stay', () => {
    const row = SNAPSHOT_FIXTURE.find(({ kind, id }) => kind === 'style' && id === 'waltz')
    if (!row || !isRecord(row.body)) throw new Error('no style')
    const body = { ...row.body, variations: [{ rh: 'not-yet', lh: 'not-yet' }] }
    keepContent([{ ...row, version: 'later', body }])
    expect(styleBook([]).styles.map(({ id }) => id)).toStrictEqual(['pop-1', 'slow-blues'])
  })
})
