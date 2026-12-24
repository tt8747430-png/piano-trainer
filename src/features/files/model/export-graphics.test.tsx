import { describe, expect, it } from 'vitest'
import { focusFlow, renameFlow, splitFlow, type PieceMusic } from '@/entities/piece'
import { laidOutPages, type GraphicsNames } from './export-graphics'

const SUITE: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C G', '{chorus} C G'],
  staves: [{ notes: 'C5/4 | G4/4 | E5/4 | D5/4' }],
}

const NAMES: GraphicsNames = {
  title: 'Suite',
  staffNames: [],
  piano: 'Piano',
  pianoShort: 'Pno.',
  credits: { words: [], music: [], arranger: '' },
  files: {
    part: (title, part) => `${title} – ${part}`,
    parts: (title) => `${title} – parts`,
    booklet: (title) => `${title} – booklet`,
    twoUp: (title) => `${title} – 2-up`,
  },
  words: {
    name: (name) => String(name),
    kind: (instrument) => String(instrument),
    to: (name) => `to ${name}`,
    divisi: 'div.',
    unison: 'unis.',
  },
}

const withBreak = (flowBreak: 'page' | 'none'): PieceMusic => {
  const music = splitFlow(SUITE, 2)
  return { ...music, layouts: { ...music.layouts, score: { flowBreak } } }
}

const systems = (svg: string) =>
  new DOMParser().parseFromString(svg, 'image/svg+xml').querySelectorAll('g.system').length

describe('movements on the printed pages', () => {
  it('starts each movement on a new page when the layout says so', async () => {
    const pages = await laidOutPages(withBreak('page'), NAMES, 'score')
    expect(pages).toHaveLength(2)
  })

  it('starts the next movement under the last one when there is room, as Dorico does', async () => {
    const pages = await laidOutPages(withBreak('none'), NAMES, 'score')
    expect(pages).toHaveLength(1)
    const [page = ''] = pages
    expect(systems(page)).toBeGreaterThanOrEqual(2)
    const joined = new DOMParser().parseFromString(page, 'image/svg+xml').querySelector('g.joined')
    expect(joined).not.toBeNull()
    expect(joined?.querySelectorAll('tspan.num')).toHaveLength(0)
  })

  it('prints the subtitle and the first movement’s title under the song’s, as Dorico does', async () => {
    const music = focusFlow(renameFlow(withBreak('page'), 'f1', 'Allegro'), 'f1')
    const [first = ''] = await laidOutPages(
      { ...music, header: { subtitle: 'for piano' } },
      NAMES,
      'score',
    )
    expect(first).toContain('Allegro')
    expect(first).toContain('for piano')
  })
})
