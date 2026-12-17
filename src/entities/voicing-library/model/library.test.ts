import { describe, expect, it } from 'vitest'
import { midi, pitchClass, transposeShape, type Shape } from '@/shared/lib/music'
import {
  allTagged,
  duplicated,
  keptShape,
  moved,
  placesOf,
  putBack,
  sections,
  tagged,
  withNew,
  without,
  type VoicingLibrary,
} from './library'

const shape = (keys: readonly number[], root: number): Shape => ({
  keys: keys.map((key) => midi(key)),
  root: pitchClass(root),
})

const DROP_2 = shape([55, 60, 64, 71], 0)
const SO_WHAT = shape([52, 57, 62, 67, 71], 4)
const EMPTY: VoicingLibrary = { voicings: [], next: 1 }

const kept = [
  { ...DROP_2, name: 'Maj7 drop 2' },
  { ...SO_WHAT, name: 'So What' },
].reduce(withNew, EMPTY)

describe('duplicate detection', () => {
  it('finds a kept voicing with the same shape, in another key', () => {
    expect(keptShape(kept.voicings, transposeShape(DROP_2, 3))?.name).toBe('Maj7 drop 2')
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
  it('numbers each new voicing and keeps its keys lowest first', () => {
    const made = withNew(EMPTY, { ...shape([71, 55, 64, 60], 0), name: '  Maj7   drop 2 ' })
    expect(made.voicings[0]).toMatchObject({ id: 'voicing-1', name: 'Maj7 drop 2', folder: null })
    expect(made.voicings[0]?.keys).toEqual(DROP_2.keys)
    expect(made.next).toBe(2)
  })

  it('shows folders by name, then the voicings in no folder', () => {
    const filed = moved(kept, ['voicing-2'], 'Modal')
    expect(sections(filed.voicings, '', null).map((each) => each.folder)).toEqual(['Modal', null])
  })

  it('finds by name, folder or tag, and by the tag chosen', () => {
    const marked = tagged(moved(kept, ['voicing-2'], 'Modal'), ['voicing-1'], 'Drop 2')
    expect(
      sections(marked.voicings, 'modal', null).flatMap((each) => each.voicings.map((v) => v.name)),
    ).toEqual(['So What'])
    expect(
      sections(marked.voicings, '', 'Drop 2').flatMap((each) => each.voicings.map((v) => v.name)),
    ).toEqual(['Maj7 drop 2'])
    expect(tagged(marked, ['voicing-1'], 'Drop 2').voicings[0]?.tags).toEqual([])
  })

  it('places a copy after its voicing and deletes one by its id', () => {
    const copied = duplicated(kept, 'voicing-1', 'Maj7 drop 2 copy')
    expect(copied.voicings.map((each) => each.id)).toEqual(['voicing-1', 'voicing-3', 'voicing-2'])
    expect(without(copied, ['voicing-1']).voicings.map((each) => each.id)).toEqual([
      'voicing-3',
      'voicing-2',
    ])
  })
})

describe('many voicings at once', () => {
  const three = [
    { ...DROP_2, name: 'Maj7 drop 2' },
    { ...SO_WHAT, name: 'So What' },
    { ...shape([48, 52, 59], 0), name: 'Shell' },
  ].reduce(withNew, EMPTY)
  const ids = ['voicing-1', 'voicing-3']
  const folders = (library: VoicingLibrary) => library.voicings.map((each) => each.folder)
  const tags = (library: VoicingLibrary) => library.voicings.map((each) => each.tags)

  it('moves every picked voicing into one folder and out again', () => {
    const filed = moved(three, ids, '  Ballads ')
    expect(folders(filed)).toEqual(['Ballads', null, 'Ballads'])
    expect(folders(moved(filed, ids, null))).toEqual([null, null, null])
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
})
