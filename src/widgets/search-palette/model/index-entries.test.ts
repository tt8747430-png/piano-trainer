import { describe, expect, it } from 'vitest'
import { searchIndex, type IndexEntry } from './index-entries'

const progression = (id: string, detail: string): IndexEntry => ({
  id,
  kind: 'progressions',
  title: id,
  detail,
  words: [],
  target: { opens: 'progression', id },
})

const ENTRIES = [
  progression('Clocks', 'I – v – v – ii'),
  progression('Turnaround', 'I – vi – ii – V – I'),
  progression('Jazz cadence', 'ii7 – V7 – Imaj7'),
  progression('Major cadence', 'ii – V – I'),
  progression('Minor cadence', 'ii° – V – i'),
]

const found = (query: string) =>
  searchIndex(ENTRIES, query).flatMap((group) => group.entries.map((entry) => entry.id))

describe('a progression looked for by its numerals', () => {
  it('comes in the order they are typed, the shortest first', () => {
    expect(found('ii V I')).toEqual(['Jazz cadence', 'Major cadence', 'Turnaround'])
    expect(found('ii-V-I')).toEqual(found('ii V I'))
  })

  it('is found however the numerals are cased', () => {
    expect(found('II V I')).toContain('Major cadence')
  })
})
