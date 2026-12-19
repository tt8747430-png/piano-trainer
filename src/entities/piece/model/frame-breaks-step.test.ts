import { describe, expect, it } from 'vitest'
import { parseChart } from './parse-chart'
import { framesOfPageBreaks, layoutPaged } from './frame-breaks-step'
import { sharedMusicInBars } from './sections-step'

const SONG = { key: 'C', meter: '4/4', tempo: 80, pattern: 'r1' } as const

describe('the step that turns page breaks into frame breaks and bars per system into system breaks', () => {
  it('writes a page break as a frame break and leaves other lines as written', () => {
    const body = { ...SONG, lines: ['{verse}  C F', 'Page G "la" :| {key=D} D'] }
    expect(framesOfPageBreaks(body).lines).toEqual(['{verse}  C F', '{frame} G "la" :| {key=D} D'])
  })

  it('cuts each line evenly into systems of at most the bars per system, harmonies and versions too', () => {
    const lines = ['{verse} |: C "a" F G :| {key=D} D E', '{chorus} C F']
    const body = {
      ...SONG,
      lines,
      harmonies: [{ id: 'h', name: { en: 'H', ru: 'Г' }, lines: { 0: 'Am F G Dm Em', 1: 'C G' } }],
      layouts: { score: { barsPerLine: 2, pageSize: 'a5' } },
      versions: [{ id: 'v', name: { en: 'V', ru: 'В' }, music: { ...SONG, lines } }],
    }
    const cut = ['{verse} |: C "a" F', 'G :| {key=D} D', 'E', '{chorus} C F']
    const stepped = framesOfPageBreaks(body)
    expect(stepped.lines).toEqual(cut)
    expect(stepped.harmonies).toEqual([
      { ...body.harmonies[0], lines: { 0: 'Am F', 1: 'G Dm', 2: 'Em', 3: 'C G' } },
    ])
    expect(stepped.layouts).toEqual({ score: { pageSize: 'a5' } })
    expect(stepped.versions).toEqual([{ ...body.versions[0], music: { ...SONG, lines } }])
    expect(() =>
      parseChart({ id: 'x', title: 'x', kind: 'song', ...SONG, lines: cut }),
    ).not.toThrow()
  })

  it('takes the page number off the default page when page numbers were hidden', () => {
    expect(layoutPaged({ pageNumbers: 'none' })).toEqual({
      pages: {
        templates: [
          {
            id: 'default',
            kind: 'default',
            frames: [expect.objectContaining({ id: 'music', kind: 'music' })],
          },
        ],
      },
    })
    expect(layoutPaged({ pageNumbers: 'fromSecond', staffSize: 6 })).toEqual({ staffSize: 6 })
  })

  it('runs on shared songs read from before the step', () => {
    expect(sharedMusicInBars({ ...SONG, lines: ['{verse} Page C'] })).toMatchObject({
      flows: [{ music: { lines: ['{verse} {frame} C'] } }],
    })
  })
})
