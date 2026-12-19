import { describe, expect, it } from 'vitest'
import { chartOf } from './chart'
import { tempoOntoBars } from './tempo-step'

const SONG = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F', 'G C'],
} as const

describe('the step that moves tempo marks off the notes', () => {
  it('moves a staff note’s tempo mark to its bar, at its beat, with its word and flags', () => {
    const body = {
      ...SONG,
      staves: [
        {
          notes: 'C5/1 D5/1[tempo:120,stacc] E5/2 | F5/4 | G5/4[tempo:90,tw:adagio,tapprox] | C5/4',
        },
      ],
    }
    expect(tempoOntoBars(body)).toEqual({
      ...SONG,
      lines: ['{verse} {tempo=120 at=1} C F', '{tempo=90 word=adagio approx} G C'],
      staves: [{ notes: 'C5/1 D5/1[stacc] E5/2 | F5/4 | G5/4 | C5/4' }],
    })
  })

  it('places a hand’s tempo mark by its bar and keeps the song’s tempo unit', () => {
    const body = {
      ...SONG,
      meter: '6/8',
      tempoUnit: '8',
      lines: ['{verse} C F', '{meter=3/4} G C'],
      hands: { rh: '- | - | E4/1.5 F4/1.5[tempo:40,tw:adagio,tword] | -', lh: '- | - | - | -' },
    }
    expect(tempoOntoBars(body)).toMatchObject({
      lines: ['{verse} C F', '{meter=3/4} {tempo=80 at=1.5 unit=8 word=adagio wordonly} G C'],
      hands: { rh: '- | - | E4/1.5 F4/1.5 | -' },
    })
  })

  it('reads the moved song, and changes nothing twice', () => {
    const body = { ...SONG, staves: [{ notes: 'C5/4 | F5/2 G5/2[tempo:100] | G5/4 | C5/4' }] }
    const once = tempoOntoBars(body)
    expect(tempoOntoBars(once)).toEqual(once)
    const lines = ['{verse} C {tempo=100 at=2} F', 'G C']
    expect(once).toMatchObject({ lines })
    const chart = chartOf({ ...SONG, id: 'moved', kind: 'song', title: 'Moved', key: 'C', lines })
    expect(chart.sections[0]?.systems[0]?.[1]?.tempoChanges).toEqual([{ tempo: 100, at: 20160 }])
  })

  it('moves the tempo marks of the song’s versions too', () => {
    const music = { ...SONG, staves: [{ notes: 'C5/4[tempo:100] | F5/4 | G5/4 | C5/4' }] }
    expect(tempoOntoBars({ ...SONG, versions: [{ id: 'v', music }] })).toEqual({
      ...SONG,
      versions: [
        {
          id: 'v',
          music: {
            ...SONG,
            tempo: 100,
            staves: [{ notes: 'C5/4 | F5/4 | G5/4 | C5/4' }],
          },
        },
      ],
    })
  })

  it('keeps every tempo mark of a bar in place, after the bar’s own change', () => {
    const body = {
      ...SONG,
      lines: ['{verse} {tempo=70} C F', 'G C'],
      staves: [{ notes: 'C5/1 D5/1[tempo:60] E5/1 F5/1[tempo:50] | F5/4 | G5/4 | C5/4' }],
    }
    expect(tempoOntoBars(body)).toMatchObject({
      lines: ['{verse} {tempo=70} {tempo=60 at=1} {tempo=50 at=3} C F', 'G C'],
      staves: [{ notes: 'C5/1 D5/1 E5/1 F5/1 | F5/4 | G5/4 | C5/4' }],
    })
  })

  it('puts a moved tempo after the previous bar’s end marks and words, so the line still reads', () => {
    const body = {
      ...SONG,
      lines: ['{verse} G "la" C "li" :| D G'],
      staves: [{ notes: 'G4/4 | C5/4 | D5/4[tempo:120] | G4/4' }],
    }
    const lines = ['{verse} G "la" C "li" :| {tempo=120} D G']
    expect(tempoOntoBars(body)).toMatchObject({ lines })
    const chart = chartOf({ ...SONG, id: 'moved', kind: 'song', title: 'Moved', key: 'C', lines })
    expect(chart.sections[0]?.systems[0]?.[2]?.tempoChanges).toEqual([{ tempo: 120 }])
  })

  it('makes a tempo mark on the first note the song’s own tempo, not an opening change', () => {
    const body = { ...SONG, staves: [{ notes: 'C5/4[tempo:100,tw:andante] | F5/4 | G5/4 | C5/4' }] }
    expect(tempoOntoBars(body)).toEqual({
      ...SONG,
      tempo: 100,
      tempoText: 'Andante',
      staves: [{ notes: 'C5/4 | F5/4 | G5/4 | C5/4' }],
    })
  })
})
