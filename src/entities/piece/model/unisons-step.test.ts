import { describe, expect, it } from 'vitest'
import { unisonRuleDropped } from './steps'
import { notationWithoutUnisons } from './unisons-step'

const SONG = { key: 'C', meter: '4/4', tempo: 80, pattern: 'r1', lines: ['{verse} C'] }

describe('the step that drops the unison rule Verovio already follows', () => {
  it('drops unisons from the song’s and its versions’ notation rules, keeping the rest', () => {
    const notation = { unisons: 'apart', beams: 'beat' }
    const body = { ...SONG, notation, versions: [{ id: 'v', music: { ...SONG, notation } }] }
    expect(notationWithoutUnisons(body)).toEqual({
      ...SONG,
      notation: { beams: 'beat' },
      versions: [{ id: 'v', music: { ...SONG, notation: { beams: 'beat' } } }],
    })
  })

  it('drops notation rules left empty, and leaves songs without the rule as they are', () => {
    expect(notationWithoutUnisons({ ...SONG, notation: { unisons: 'shared' } })).toEqual(SONG)
    expect(notationWithoutUnisons(SONG)).toEqual(SONG)
  })

  it('drops it from the layout kept for new songs', () => {
    const saved = {
      songs: [],
      newLayout: { format: {}, notation: { unisons: 'apart', beams: 'beat' } },
    }
    expect(unisonRuleDropped(saved)).toEqual({
      songs: [],
      newLayout: { format: {}, notation: { beams: 'beat' } },
    })
    expect(unisonRuleDropped({ songs: [], newLayout: { notation: { unisons: 'apart' } } })).toEqual(
      { songs: [], newLayout: {} },
    )
  })
})
