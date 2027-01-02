import { describe, expect, it } from 'vitest'
import { midi, pitchClass, type Shape } from '@piano/music'
import {
  allTagged,
  collectionOf,
  duplicated,
  filed,
  keptShape,
  placesOf,
  putBack,
  sections,
  tagged,
  withCollection,
  withNew,
  without,
  type NewVoicing,
  type VoicingLibrary,
} from './library'
import { VOICING_NAME_MAX } from './types'

const moved = (library: VoicingLibrary, ids: readonly string[], folder: string | null) =>
  folder === null
    ? filed(library, ids, null)
    : (withCollection(library, folder, ids)?.library ?? library)

const shape = (keys: readonly number[], root: number): Shape => ({
  keys: keys.map((key) => midi(key)),
  root: pitchClass(root),
})

const DROP_2 = shape([55, 60, 64, 71], 0)
const SO_WHAT = shape([52, 57, 62, 67, 71], 4)
const EMPTY: VoicingLibrary = { voicings: [], collections: [] }

const numbered = (library: VoicingLibrary, made: NewVoicing, at: number) =>
  withNew(library, made, `voicing-${at + 1}`)

const kept = [
  { ...DROP_2, name: 'Maj7 drop 2' },
  { ...SO_WHAT, name: 'So What' },
].reduce(numbered, EMPTY)

describe('duplicate detection', () => {
  it('finds a kept voicing with the same shape, in another key', () => {
    expect(keptShape(kept.voicings, shape([58, 63, 67, 74], 3))?.name).toBe('Maj7 drop 2')
  })

  it('finds nothing for a shape with another root or another key moved', () => {
    expect(keptShape(kept.voicings, shape([55, 60, 64, 71], 7))).toBeUndefined()
    expect(keptShape(kept.voicings, shape([55, 60, 65, 71], 0))).toBeUndefined()
  })

  it('leaves out the voicing being edited', () => {
    expect(keptShape(kept.voicings, DROP_2, 'voicing-1')).toBeUndefined()
  })
})

describe('the library', () => {
  it('keeps a new voicing’s keys lowest first and its name tidy', () => {
    const made = withNew(EMPTY, { ...shape([71, 55, 64, 60], 0), name: '  Maj7   drop 2 ' })
    expect(made.voicings[0]).toMatchObject({ name: 'Maj7 drop 2' })
    expect(made.collections).toEqual([])
    expect(made.voicings[0]?.keys).toEqual(DROP_2.keys)
  })

  it('shows folders by name, then the voicings in no folder', () => {
    const filed = moved(kept, ['voicing-2'], 'Modal')
    expect(sections(filed, '', null).map((each) => each.collection?.name ?? null)).toEqual([
      'Modal',
      null,
    ])
  })

  it('finds by name, folder or tag, and by the tag chosen', () => {
    const marked = tagged(moved(kept, ['voicing-2'], 'Modal'), ['voicing-1'], 'Drop 2')
    expect(
      sections(marked, 'modal', null).flatMap((each) => each.voicings.map((v) => v.name)),
    ).toEqual(['So What'])
    expect(
      sections(marked, '', 'Drop 2').flatMap((each) => each.voicings.map((v) => v.name)),
    ).toEqual(['Maj7 drop 2'])
    expect(tagged(marked, ['voicing-1'], 'Drop 2').voicings[0]?.tags).toEqual([])
  })

  it('forgives a typing slip when nothing matches exactly', () => {
    const marked = moved(kept, ['voicing-2'], 'Modal')
    const found = (query: string) =>
      sections(marked, query, null).flatMap((each) => each.voicings.map((v) => v.name))
    expect(found('modall')).toEqual(['So What'])
    expect(found('waltz')).toEqual([])
  })

  it("puts a copy in its voicing's folder, right after it", () => {
    const copied = duplicated(moved(kept, ['voicing-1'], 'Drop'), 'voicing-1', 'Copy')
    const copy = copied.voicings[1]?.id
    expect(copied.collections.map((each) => each.items)).toEqual([['voicing-1', copy]])
  })

  it('keeps a copy’s name within the longest a voicing can have', () => {
    const copied = duplicated(kept, 'voicing-1', 'x'.repeat(VOICING_NAME_MAX + 5))
    expect(copied.voicings[1]?.name).toHaveLength(VOICING_NAME_MAX)
  })

  it('places a copy after its voicing and deletes one by its id', () => {
    const copied = duplicated(kept, 'voicing-1', 'Maj7 drop 2 copy')
    const names = (library: VoicingLibrary) => library.voicings.map((each) => each.name)
    expect(names(copied)).toEqual(['Maj7 drop 2', 'Maj7 drop 2 copy', 'So What'])
    expect(names(without(copied, ['voicing-1']))).toEqual(['Maj7 drop 2 copy', 'So What'])
  })
})

describe('many voicings at once', () => {
  const three = [
    { ...DROP_2, name: 'Maj7 drop 2' },
    { ...SO_WHAT, name: 'So What' },
    { ...shape([48, 52, 59], 0), name: 'Shell' },
  ].reduce(numbered, EMPTY)
  const ids = ['voicing-1', 'voicing-3']
  const folders = (library: VoicingLibrary) =>
    library.voicings.map((each) => collectionOf(library, each.id)?.name ?? null)
  const tags = (library: VoicingLibrary) => library.voicings.map((each) => each.tags)

  it('moves every picked voicing into one folder and out again', () => {
    const filed = moved(three, ids, '  Ballads ')
    expect(folders(filed)).toEqual(['Ballads', null, 'Ballads'])
    expect(filed.collections).toMatchObject([
      { kind: 'voicings', name: 'Ballads', parent: null, items: ids },
    ])
    expect(folders(moved(filed, ids, null))).toEqual([null, null, null])
  })

  it('moves into the folder of that name, and drops a folder its last voicing leaves', () => {
    const filed = moved(moved(three, ['voicing-1'], 'Ballads'), ['voicing-2'], 'Modal')
    const joined = moved(filed, ['voicing-3', 'voicing-2'], 'Ballads')
    expect(joined.collections).toMatchObject([
      {
        kind: 'voicings',
        name: 'Ballads',
        parent: null,
        items: ['voicing-1', 'voicing-3', 'voicing-2'],
      },
    ])
  })

  it('adds a tag to every picked voicing when one of them lacks it', () => {
    const one = tagged(three, ['voicing-1'], 'Rootless')
    expect(tags(tagged(one, ids, 'Rootless'))).toEqual([['Rootless'], [], ['Rootless']])
  })

  it('takes a tag from every picked voicing when all of them have it', () => {
    const both = tagged(three, ids, 'Rootless')
    expect(
      allTagged(
        both.voicings.filter((each) => ids.includes(each.id)),
        'Rootless',
      ),
    ).toBe(true)
    expect(tags(tagged(both, ids, 'Rootless'))).toEqual([[], [], []])
  })

  it('deletes the picked voicings and puts each back in its place', () => {
    const gone = placesOf(three, ids)
    const left = without(three, ids)
    expect(left.voicings.map((each) => each.id)).toEqual(['voicing-2'])
    expect(putBack(left, gone).voicings.map((each) => each.id)).toEqual([
      'voicing-1',
      'voicing-2',
      'voicing-3',
    ])
    expect(putBack(three, gone).voicings).toHaveLength(3)
  })

  it('puts a deleted voicing back in its folder, making the folder again if it was dropped', () => {
    const filed = moved(moved(three, ['voicing-1', 'voicing-2'], 'Ballads'), ['voicing-3'], 'Modal')
    const gone = placesOf(filed, ['voicing-1', 'voicing-3'])
    const left = without(filed, ['voicing-1', 'voicing-3'])
    expect(left.collections.map((each) => [each.name, each.items])).toEqual([
      ['Ballads', ['voicing-2']],
    ])
    expect(putBack(left, gone).collections).toEqual(filed.collections)
  })
})
