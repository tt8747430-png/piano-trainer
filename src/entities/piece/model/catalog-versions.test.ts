import { afterEach, describe, expect, it } from 'vitest'
import { keepContent } from '@/shared/api/content'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import { createMemoryStorage, isRecord } from '@/shared/lib'
import { editsOnMusic, keepCatalogVersionsOnMusic, versionsOnMusic } from './catalog-versions'
import type { PieceMusic } from './music'
import { selectVersionMusic } from './selectors'
import type { SongVersions } from './song-versions'
import { createPiecesStore } from './store'
import { musicPrints, versionChanges } from './version-changes'

const withNotes = (notes: string): PieceMusic => ({
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: [],
  staves: [{ name: 'Voice', notes }],
})

const BARS = ['C4/1', 'D4/1', 'E4/1', 'F4/1', 'G4/1', 'A4/1']
const CATALOG = withNotes(BARS.join(' | '))
const MINE = withNotes(BARS.with(3, 'F4/2 F4/2').join(' | '))
const TWO_BARS_BEFORE_BAR_3 = withNotes(BARS.toSpliced(2, 0, 'B3/1', 'B3/1').join(' | '))
const BAR_4_REMOVED = withNotes(BARS.toSpliced(3, 1).join(' | '))

const changedBars = (versions: SongVersions): readonly number[] =>
  Object.values(versions.list[0]?.changes?.flows ?? {}).flatMap((flow) =>
    Object.keys(flow.staves?.at?.[0]?.notes?.at ?? {}).map(Number),
  )

const basePrints = (music: PieceMusic): SongVersions => ({
  list: [{ id: 'v1', name: 'Mine', params: {}, changes: versionChanges(music, MINE) }],
  opens: 'v1',
  next: 2,
  names: {},
  basePrints: { original: musicPrints(music) },
})

describe('a learner’s versions of a catalog song when the catalog song changes', () => {
  it('move the learner’s change on bar 4 to bar 6 when two bars come in before bar 3', () => {
    const versions = basePrints(CATALOG)
    expect(changedBars(versions)).toEqual([3])
    const moved = versionsOnMusic(versions, () => TWO_BARS_BEFORE_BAR_3)
    expect(changedBars(moved)).toEqual([5])
    expect(moved.basePrints?.original).toEqual(musicPrints(TWO_BARS_BEFORE_BAR_3))
  })

  it('drop the change of a bar the catalog song no longer has', () => {
    const moved = versionsOnMusic(basePrints(CATALOG), () => BAR_4_REMOVED)
    expect(changedBars(moved)).toEqual([])
    expect(moved.basePrints?.original).toEqual(musicPrints(BAR_4_REMOVED))
  })

  it('stay as they are while the catalog song is unchanged', () => {
    const versions = basePrints(CATALOG)
    expect(versionsOnMusic(versions, () => withNotes(BARS.join(' | ')))).toBe(versions)
  })

  it('record the music they are made on when it is not yet known, and forget it with them', () => {
    const { basePrints: _basePrints, ...unknown } = basePrints(CATALOG)
    const recorded = versionsOnMusic(unknown, () => CATALOG)
    expect(recorded.list).toBe(unknown.list)
    expect(recorded.basePrints).toEqual({ original: musicPrints(CATALOG) })
    const gone = versionsOnMusic({ ...recorded, list: [] }, () => CATALOG)
    expect(gone.basePrints).toBeUndefined()
  })

  it('keep the music a version was made on while its source is gone', () => {
    const versions = basePrints(CATALOG)
    expect(versionsOnMusic(versions, () => undefined)).toBe(versions)
  })
})

const HOUSE = SNAPSHOT_FIXTURE.find((row) => row.kind === 'piece' && row.id === 'house')
const houseWith = (notes: string) => {
  if (!HOUSE || !isRecord(HOUSE.body)) throw new Error('The fixture has the house')
  return { ...HOUSE, version: notes, body: { ...HOUSE.body, staves: [{ notes }] } }
}

describe('a learner’s own edit of a catalog piece when the catalog piece changes', () => {
  const edit = { changes: versionChanges(CATALOG, MINE), basePrints: musicPrints(CATALOG) }
  const bars = (moved: { readonly changes: typeof edit.changes }) =>
    changedBars({
      list: [{ id: 'v1', name: '', params: {}, changes: moved.changes }],
      opens: 'v1',
      next: 2,
      names: {},
    })

  it('follows the bars the catalog piece gained', () => {
    const moved = editsOnMusic(edit, TWO_BARS_BEFORE_BAR_3)
    expect(bars(moved)).toEqual([5])
    expect(moved.basePrints).toEqual(musicPrints(TWO_BARS_BEFORE_BAR_3))
  })

  it('stays the same edit while the piece is unchanged or gone', () => {
    expect(editsOnMusic(edit, withNotes(BARS.join(' | ')))).toBe(edit)
    expect(editsOnMusic(edit, undefined)).toBe(edit)
  })

  it('learns the music it is made on when that was not kept', () => {
    const { basePrints: _basePrints, ...unknown } = edit
    expect(editsOnMusic(unknown, CATALOG)).toEqual(edit)
  })
})

describe('the pieces store of a device', () => {
  afterEach(() => keepContent([]))

  it('renumbers a catalog song’s versions once, when the catalog song has changed', () => {
    keepContent([houseWith(BARS.join(' | '))])
    const storage = createMemoryStorage()
    const store = createPiecesStore({ storage, otherTabs: new EventTarget() })
    keepCatalogVersionsOnMusic(store)
    const versions: SongVersions = {
      list: [{ id: 'v1', name: 'Mine', params: {}, changes: versionChanges(CATALOG, MINE) }],
      opens: 'v1',
      next: 2,
      names: {},
    }
    store.setState({ songVersions: { house: versions } })
    const recorded = store.getState().songVersions.house
    expect(recorded?.basePrints?.original).toBeDefined()
    expect(changedBars(recorded ?? versions)).toEqual([3])

    keepContent([houseWith(BARS.toSpliced(2, 0, 'B3/1', 'B3/1').join(' | '))])
    const later = createPiecesStore({ storage, otherTabs: new EventTarget() })
    keepCatalogVersionsOnMusic(later)
    const moved = later.getState().songVersions
    expect(changedBars(moved.house ?? versions)).toEqual([5])
    expect(selectVersionMusic(later.getState(), 'house', 'v1')?.staves?.[0]?.notes).toBe(
      'C4/1 | D4/1 | B3/1 | B3/1 | E4/1 | F4/2 F4/2 | G4/1 | A4/1',
    )
    later.setState({ annotations: {} })
    expect(later.getState().songVersions).toBe(moved)
  })
})
