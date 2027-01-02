import { describe, expect, it } from 'vitest'
import { flowOf, focusFlow, renameFlow, splitFlow, type PieceMusic } from '@/entities/piece'
import '@/styles/index.css'
import {
  bareCredits,
  barPages,
  laidOutPages,
  partTitles,
  type GraphicsNames,
} from './export-graphics'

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
  staffTitle: (name, place) => name ?? (place === 0 ? 'Melody' : `Staff ${place + 1}`),
  piano: 'Piano',
  pianoShort: 'Pno.',
  credits: { words: [], music: [], arranger: '' },
  shown: { chordSymbols: true, lyrics: true, fingers: true },
  headingsOf: ({ lines }) => lines.map((_, at) => (at === 0 ? 'Verse' : 'Chorus')),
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

const staffCounts = (svg: string) =>
  [...new DOMParser().parseFromString(svg, 'image/svg+xml').querySelectorAll('g.system')].map(
    (system) => system.querySelector('g.measure')?.querySelectorAll(':scope > g.staff').length,
  )

it('exports the extra piano staff only in the systems it stands in', async () => {
  const prelude: PieceMusic = {
    ...SUITE,
    lines: ['{verse} C C C C'],
    hands: { rh: 'C5/4 | r/4 | r/4 | F5/4', lh: 'C3/4 | r/4 | E3/4 | F3/4' },
    staves: [
      {
        clef: 'treble',
        notes: 'r/4 | r/4 | r/4 | C6/4',
        extra: { hand: 'rh', side: 'above', bars: [{ first: 3, last: 3 }] },
      },
    ],
    layouts: { score: { barsPerSystem: 2 } },
  }
  const pages = await laidOutPages(prelude, NAMES, 'score')
  expect(pages.flatMap(staffCounts)).toEqual([2, 3])
})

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

  it('prints every movement’s title in one size', async () => {
    const split = withBreak('page')
    const named = renameFlow(renameFlow(split, 'f1', 'Allegro'), flowOf(split).id, 'Adagio')
    const pages = await laidOutPages(focusFlow(named, 'f1'), NAMES, 'score')
    const sizeOf = (title: string) =>
      pages.flatMap((page) =>
        [...drawn(page).querySelectorAll('tspan[font-size]')]
          .filter((each) => each.textContent.trim() === title)
          .map((each) => each.getAttribute('font-size')),
      )
    expect(sizeOf('Adagio')).toHaveLength(1)
    expect(sizeOf('Adagio')).toEqual(sizeOf('Allegro'))
  })
})

const drawn = (svg: string) => new DOMParser().parseFromString(svg, 'image/svg+xml')
const said = (page: Document, selector: string) =>
  [...page.querySelectorAll(selector)].map((each) => each.textContent.replace(/[^\w=]/g, ''))

describe('the lines of a printed page', () => {
  const song = (lines: readonly string[], barsPerSystem?: 'breaks' | number): PieceMusic => ({
    ...SUITE,
    lines,
    staves: [{ notes: Array.from({ length: 9 }, () => 'C5/1 D5/1 E5/1 F5/1').join(' | ') }],
    layouts: { score: barsPerSystem === undefined ? {} : { barsPerSystem } },
  })
  const nine = ['{verse} C C C C C C C C C']

  it.each([
    ['follow the system breaks', song(['{verse} C C', 'C C C', 'C C C C']), [2, 3, 4]],
    ['hold a fixed number of bars', song(nine, 3), [3, 3, 3]],
    ['hold it over the breaks set before', song(['{verse} C C C C', 'C C C C C'], 3), [3, 3, 3]],
    ['hold it however crowded', song(nine, 8), [8, 1]],
    [
      'follow only the breaks when locked',
      song(['{verse} C C C C C C C C', 'C'], 'breaks'),
      [8, 1],
    ],
  ])('%s', async (_, music, bars) => {
    const pages = await laidOutPages(music, NAMES, 'score')
    const lines = pages.flatMap((page) =>
      [...drawn(page).querySelectorAll('g.system')].map(
        (system) => system.querySelectorAll('g.measure').length,
      ),
    )
    expect(lines).toEqual(bars)
  })
})

describe('what a page prints', () => {
  const song: PieceMusic = {
    ...SUITE,
    hands: {
      rh: 'C5^1/4 | G4^5/4 | E5/4 | D5/4',
      lh: 'C3/4 | G2/4 | C3/4 | G2/4',
    },
    staves: [],
  }

  it('prints the chord symbols, the fingerings and the section headings the score shows', async () => {
    const [svg = ''] = await laidOutPages(song, NAMES, 'score')
    const page = drawn(svg)
    expect(said(page, 'g.harm')).toEqual(['C', 'G', 'C', 'G'])
    expect(said(page, 'g.fing')).toEqual(['1', '5'])
    expect(said(page, 'g[id*="-heading-"]')).toEqual(['Verse=80', 'Chorus'])
  })

  it('names a piano on its own at the first system only', async () => {
    const [svg = ''] = await laidOutPages(song, NAMES, 'score')
    const page = drawn(svg)
    expect(said(page, 'g.label')).toEqual(['Piano'])
    expect(said(page, 'g.labelAbbr').filter(Boolean)).toEqual([])
  })

  it('names a staff without a name as the score on screen does', async () => {
    const two: PieceMusic = {
      ...SUITE,
      hands: { rh: 'C4/4 | C4/4 | C4/4 | C4/4', lh: 'C3/4 | C3/4 | C3/4 | C3/4' },
      layouts: { score: { barsPerSystem: 2 } },
    }
    const [svg = ''] = await laidOutPages(two, NAMES, 'score')
    const page = drawn(svg)
    expect(said(page, 'g.label').filter(Boolean)).toEqual(['Piano', 'Melody'])
    expect(said(page, 'g.labelAbbr').filter(Boolean)).toEqual(['Pno'])
  })

  it('leaves out what the view hides', async () => {
    const shown = { chordSymbols: false, lyrics: false, fingers: false }
    const [svg = ''] = await laidOutPages(song, { ...NAMES, shown }, 'score')
    expect(drawn(svg).querySelectorAll('g.harm, g.fing')).toHaveLength(0)
  })

  it('frames the bar numbers as the layout asks', async () => {
    const layouts = { score: { barNumbers: 'every', barNumberFrame: 'box' } } as const
    const [svg = ''] = await laidOutPages({ ...song, layouts }, NAMES, 'score')
    const page = drawn(svg)
    expect(page.querySelectorAll('g.mNum').length).toBeGreaterThan(1)
    expect(page.querySelectorAll('g.mNum rect')).toHaveLength(
      page.querySelectorAll('g.mNum').length,
    )
  })

  it('names the fonts of its words, since a file has none of the app’s styles', async () => {
    const [svg = ''] = await laidOutPages(song, NAMES, 'score')
    expect(svg).not.toContain('var(--')
    expect(svg).toContain('Iowan Old Style')
    expect(svg).toContain('@font-face')
  })

  it('sizes a title of two lines by its longer line', async () => {
    const lettering = async (title: string) => {
      const [svg = ''] = await laidOutPages(song, { ...NAMES, title }, 'score')
      return drawn(svg).querySelector('g.pgHead [font-size]:not([font-size="0px"])')
    }
    const one = await lettering('The universe is alive')
    const two = await lettering('The universe is alive\nfor ever and ever and ever')
    expect(two?.getAttribute('font-size')).toBe(one?.getAttribute('font-size'))
  })

  it('keeps a long title between the margins', async () => {
    const title = 'There is One whose power keeps the universe alive for ever and ever'
    const [svg = ''] = await laidOutPages(song, { ...NAMES, title }, 'score')
    const holder = document.createElement('div')
    holder.innerHTML = svg
    document.body.append(holder)
    const head = holder.querySelector('g.pgHead')?.getBoundingClientRect()
    const page = holder.querySelector('svg')?.getBoundingClientRect()
    holder.remove()
    const margin = 15 / 210
    expect(head?.left).toBeGreaterThanOrEqual((page?.width ?? 0) * margin - 1 + (page?.left ?? 0))
    expect(head?.width).toBeGreaterThan((page?.width ?? 0) / 2)
  })

  it('keeps the chord symbols of a crowded bar apart', async () => {
    const bar = 'Db/Ab@1-Db7/Cb@1-Gb/Bb@1-Gbm6/A@1'
    const crowded: PieceMusic = {
      ...SUITE,
      lines: [`{verse} ${Array.from({ length: 8 }, () => bar).join(' ')}`],
      staves: [],
    }
    const [svg = ''] = await laidOutPages(crowded, NAMES, 'score')
    const holder = document.createElement('div')
    holder.innerHTML = svg
    document.body.append(holder)
    const systems = [...holder.querySelectorAll('g.system')].map((system) =>
      [...system.querySelectorAll('g.harm')]
        .map((harm) => harm.getBoundingClientRect())
        .toSorted((a, b) => a.left - b.left),
    )
    holder.remove()
    expect(systems.flat().length).toBeGreaterThan(8)
    for (const row of systems)
      row.slice(1).forEach((box, at) => expect(box.left).toBeGreaterThan(row[at]?.right ?? 0))
  })

  it('leaves out the rests the score on screen hides', async () => {
    const [svg = ''] = await laidOutPages(
      {
        ...SUITE,
        staves: [],
        hands: { rh: 'C5/4 E4/1@1 | C5/4 | C5/4 | C5/4', lh: 'C3/4 | C3/4 | C3/4 | C3/4' },
      },
      NAMES,
      'score',
    )
    const page = new DOMParser().parseFromString(svg, 'image/svg+xml')
    expect(page.querySelectorAll('g.note').length).toBeGreaterThan(8)
    expect(page.querySelectorAll('g.rest')).toHaveLength(0)
  })
})

describe('the parts of a song', () => {
  it('are each named, a staff without a name as the score names it', () => {
    expect(partTitles(SUITE, NAMES)).toEqual(['Melody', 'Piano'])
  })

  it('never share a name, so no part replaces another', () => {
    const twins: PieceMusic = {
      ...SUITE,
      staves: [
        { name: 'Violin', notes: 'C5/4 | G4/4 | E5/4 | D5/4' },
        { name: 'Flute', notes: 'G5/4 | G5/4 | G5/4 | G5/4' },
        { name: 'Violin', notes: 'C4/4 | G4/4 | E4/4 | D4/4' },
      ],
    }
    const titles = partTitles(twins, { ...NAMES, staffNames: ['Violin', 'Flute', 'Violin'] })
    expect(new Set(titles).size).toBe(titles.length)
    expect(titles).toContain('Violin 2')
  })
})

it.each([
  [
    ['Violin', 'Violin 2', 'Violin'],
    ['Violin', 'Violin 2', 'Violin 3'],
  ],
  [
    ['Horn: F', 'Flute', 'Horn- F'],
    ['Horn: F', 'Flute', 'Horn- F 2'],
  ],
])('the parts %j are saved as %j, each in its own file', (staffNames, titles) => {
  const music: PieceMusic = {
    ...SUITE,
    staves: staffNames.map((name) => ({ name, notes: 'C5/4 | G4/4 | E5/4 | D5/4' })),
  }
  expect(partTitles(music, { ...NAMES, staffNames })).toEqual([...titles, 'Piano'])
})

describe('a title page in a file', () => {
  it('stands at the height the page shows it, with the bare names', async () => {
    const music: PieceMusic = {
      ...SUITE,
      header: { composer: 'Anna Example' },
      layouts: {
        score: {
          pages: { overrides: { 1: { template: 'title' }, 2: { template: 'first' } } },
        },
      },
    }
    const credits = { words: [], music: ['Music: Anna Example'], arranger: '' }
    const [opening = '', first = ''] = await laidOutPages(
      music,
      { ...NAMES, credits, bareCredits: bareCredits(music.header) },
      'score',
    )
    const height = (svg: string) => {
      const sheet = document.createElement('div')
      sheet.innerHTML = svg
      document.body.append(sheet)
      const page = sheet.querySelector('svg')?.getBoundingClientRect()
      const title = [
        ...sheet.querySelectorAll('g.pgHead text, g.page-frames text'),
      ][0]?.getBoundingClientRect()
      sheet.remove()
      return page && title ? (title.top - page.top) / page.height : 0
    }
    expect(systems(opening)).toBe(0)
    expect(height(first)).toBeLessThan(0.1)
    expect(height(opening)).toBeGreaterThan(0.25)
    expect(height(opening)).toBeLessThan(0.4)
    expect(opening).toContain('Anna Example')
    expect(opening).not.toContain('Music: ')
    expect(first).toContain('Music: ')
  })
})

describe('an excerpt of a few bars', () => {
  const HEADINGS = 'g[id*="-heading-"]'
  const song: PieceMusic = {
    ...SUITE,
    lines: ['{verse} C G C G', '{chorus} C G'],
    staves: [{ notes: 'C5/4 | G4/4 | E5/8 | | F5/4 | D5/4' }],
  }

  it('prints only its bars, without the title, the opening tempo or a heading from before', async () => {
    const [svg = '', ...more] = await barPages(song, NAMES, 'score', { from: 1, to: 2 })
    const page = drawn(svg)
    expect(more).toEqual([])
    expect(page.querySelectorAll('g.measure')).toHaveLength(2)
    expect(said(page, 'g.tempo')).toEqual([])
    expect(svg).not.toContain('Suite')
    expect(page.querySelectorAll('g.pgHead, g.pgFoot, g.page-frames')).toHaveLength(0)
    expect(said(page, HEADINGS)).toEqual([])
    expect(said(page, 'g.mNum')).toEqual(['2'])
  })

  it('keeps the sounding end of a note held over from the bar before', async () => {
    const [svg = ''] = await barPages(song, NAMES, 'score', { from: 3, to: 3 })
    expect(drawn(svg).querySelectorAll('g.note[id^="n-staff0-"]')).toHaveLength(1)
  })

  it('prints the heading of a section that begins with it', async () => {
    const [svg = ''] = await barPages(song, NAMES, 'score', { from: 4, to: 5 })
    expect(said(drawn(svg), HEADINGS)).toEqual(['Verse'])
  })
})

describe('chords for a capo on a printed page', () => {
  it.each([
    ['above', 4, 'C'],
    ['below', 4, 'G'],
    ['only', 0, 'G'],
  ] as const)('stacks them as the layout asks: %s', async (capoPlace, stacked, lower) => {
    const music: PieceMusic = {
      ...SUITE,
      lines: ['{verse} C G7/B', '{chorus} C Fmaj7'],
      layouts: { score: { capo: 5, capoPlace } },
    }
    const [page] = (await laidOutPages(music, NAMES, 'score')).map(drawn)
    expect(page?.querySelectorAll('g.system [data-slot="chord-line"]')).toHaveLength(stacked)
    expect(page?.querySelector('g.harm')?.textContent?.trim()).toBe(lower)
  })
})

describe('chord diagrams on a printed page', () => {
  const song = (chordDiagrams: 'none' | 'above' | 'list' | 'both'): PieceMusic => ({
    ...SUITE,
    lines: ['{verse} C G7/B', '{chorus} C Fmaj7'],
    layouts: { score: { chordDiagrams } },
  })
  const DIAGRAM = '[data-slot="key-diagram"]'
  const drawnOn = async (music: PieceMusic) => {
    const pages = await laidOutPages(music, NAMES, 'score')
    return pages.map(drawn)
  }

  it.each([
    ['none', 0, 0],
    ['above', 4, 0],
    ['list', 0, 3],
    ['both', 4, 3],
  ] as const)('draws them as the layout asks: %s', async (choice, above, listed) => {
    const [page] = await drawnOn(song(choice))
    expect(page?.querySelectorAll(`g.system ${DIAGRAM}`)).toHaveLength(above)
    expect(page?.querySelectorAll(`g.chord-list ${DIAGRAM}`)).toHaveLength(listed)
    expect(page?.querySelectorAll('[id$="-room"]')).toHaveLength(0)
  })

  it('leaves the full staff names to the first page', async () => {
    const bars = (note: string) => Array.from({ length: 40 }, () => note).join(' | ')
    const long: PieceMusic = {
      ...SUITE,
      lines: [`{verse} ${bars('C').replaceAll(' |', '')}`],
      staves: [{ notes: bars('C5/4') }],
      hands: { rh: bars('C4/4'), lh: bars('C3/4') },
      layouts: { score: { chordDiagrams: 'list', barsPerSystem: 4 } },
    }
    const [, second = ''] = await laidOutPages(long, NAMES, 'score')
    const names = said(drawn(second), 'g.label, g.labelAbbr').filter(Boolean)
    expect(new Set(names)).toEqual(new Set(['Pno']))
  })

  it('names each chord of the list once, in the order they come in', async () => {
    const [page] = await drawnOn({ ...song('list'), lines: ['{verse} C Bb/D', '{chorus} C F'] })
    const names = [...(page?.querySelectorAll('g.chord-list text') ?? [])]
    expect(names.map((name) => name.textContent)).toEqual(['C', 'B♭/D', 'F'])
    expect(page?.querySelector('style')?.textContent).toContain('Text Accidentals')
  })

  it('keeps the title, the list, the diagrams and the symbols clear of each other', async () => {
    const [svg = ''] = await laidOutPages(song('both'), NAMES, 'score')
    const holder = document.createElement('div')
    holder.innerHTML = svg
    document.body.append(holder)
    const boxes = (selector: string) =>
      [...holder.querySelectorAll(selector)].map((each) => each.getBoundingClientRect())
    const lowest = (selector: string) => Math.max(...boxes(selector).map((box) => box.bottom))
    const highest = (selector: string) => Math.min(...boxes(selector).map((box) => box.top))
    const systemTop = highest(`g.system ${DIAGRAM}`)
    expect(lowest('g.pgHead tspan.rend')).toBeLessThanOrEqual(highest('g.chord-list text'))
    expect(lowest(`g.chord-list ${DIAGRAM}`)).toBeLessThanOrEqual(systemTop)
    const symbols = boxes('g.harm > text')
    boxes(`g.system ${DIAGRAM}`).forEach((box, at) => {
      const symbol = symbols[at] ?? new DOMRect()
      expect(box.bottom).toBeLessThanOrEqual(symbol.top + symbol.height / 4)
    })
    holder.remove()
  })

  it('lists each movement’s own chords, also when it follows on the same page', async () => {
    const split = splitFlow(song('list'), 2)
    const [page] = await drawnOn({
      ...split,
      layouts: { ...split.layouts, score: { chordDiagrams: 'list', flowBreak: 'none' } },
    })
    expect(
      [...(page?.querySelectorAll('g.chord-list') ?? [])].map(
        (list) => list.querySelectorAll(DIAGRAM).length,
      ),
    ).toEqual([2, 2])
  })
})
