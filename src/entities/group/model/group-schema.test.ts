import { describe, expect, it } from 'vitest'
import { groupsOf, isGroupIn } from './selectors'
import { parseGroup } from './group-schema'

const row = (more: object = {}) => ({
  id: 'exercise-group/virtuoso',
  of: 'exercise-group',
  order: 5,
  name: { en: 'The Virtuoso Pianist', ru: 'Пианист-виртуоз' },
  shelf: 'technique',
  paint: 'grass',
  ...more,
})

describe('parseGroup', () => {
  it('reads a group named by its list and key', () => {
    expect(parseGroup('exercise-group/virtuoso', row())).toStrictEqual({ ok: true, value: row() })
  })

  it('refuses an exercise group without its paint, and a paint or icon where it does not belong', () => {
    expect(parseGroup('exercise-group/virtuoso', row({ paint: undefined })).ok).toBe(false)
    expect(parseGroup('exercise-group/virtuoso', row({ icon: 'hand' })).ok).toBe(false)
  })

  it('refuses an id outside its list, and a shelf on anything but an exercise group', () => {
    expect(parseGroup('style-family/virtuoso', row({ id: 'style-family/virtuoso' })).ok).toBe(false)
    expect(
      parseGroup('style-family/pop', row({ id: 'style-family/pop', of: 'style-family' })).ok,
    ).toBe(false)
  })
})

describe('the published groups', () => {
  it('list every kind of group in order, with both names', () => {
    expect(groupsOf('exercise-shelf').map(({ key }) => key)).toStrictEqual(['technique', 'jazz'])
    for (const group of groupsOf('progression-style')) {
      expect(group.name.en).toBeTruthy()
      expect(group.name.ru).toBeTruthy()
    }
    expect(isGroupIn('rh-figure-group', 'tune')).toBe(true)
    expect(isGroupIn('lh-figure-group', 'tune')).toBe(false)
  })
})
