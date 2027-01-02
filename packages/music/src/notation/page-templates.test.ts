import { describe, expect, it } from 'vitest'
import {
  blankStaves,
  copiedTemplate,
  editableFrames,
  frameTexts,
  holdsMusic,
  knownTemplates,
  laidPages,
  movedFrame,
  pageTemplateOf,
  savedLayoutPages,
  templateIdOf,
  withInsertedPage,
  withOverride,
  withoutInsertedPage,
  withAddedFrame,
  withFrame,
  withoutTemplate,
  withoutTitles,
  withTemplate,
  type FrameFacts,
  type PageFrame,
  type PageTemplate,
} from './page-templates'
import { runningHeads } from './running-heads'

const FACTS: FrameFacts = {
  flowTitle: 'Romashki',
  flowSubtitle: ['for piano', 'Allegro'],
  composer: ['Music: A'],
  lyricist: ['Words: B', 'Translation: C'],
  arranger: [],
  copyright: '© 2026',
}

describe('page templates as Dorico has them', () => {
  it('gives the first page the First template and every other page the Default one', () => {
    expect(pageTemplateOf(undefined, 1).id).toBe('first')
    expect(pageTemplateOf(undefined, 2).id).toBe('default')
    expect(holdsMusic(pageTemplateOf(undefined, 7))).toBe(true)
  })

  it('fills the First template’s frames with the song’s title, credits and copyright', () => {
    const texts = frameTexts(pageTemplateOf(undefined, 1), FACTS, [])
    expect(texts.map(({ id, place, align, lines }) => ({ id, place, align, lines }))).toEqual([
      { id: 'title', place: 'head', align: 'centre', lines: ['Romashki'] },
      { id: 'subtitle', place: 'head', align: 'centre', lines: ['for piano', 'Allegro'] },
      { id: 'lyricist', place: 'head', align: 'left', lines: ['Words: B', 'Translation: C'] },
      { id: 'composer', place: 'head', align: 'right', lines: ['Music: A'] },
      { id: 'copyright', place: 'foot', align: 'centre', lines: ['© 2026'] },
    ])
    expect(texts[0]?.look.size).toBeGreaterThan(texts[1]?.look.size ?? 0)
  })

  it('numbers the Default page on the outside and leaves out frames with nothing in them', () => {
    expect(frameTexts(pageTemplateOf(undefined, 2), FACTS, [])).toMatchObject([
      { id: 'page', align: 'outside', lines: ['{@page@}'] },
    ])
    expect(
      frameTexts(pageTemplateOf(undefined, 1), { ...FACTS, copyright: undefined }, []),
    ).not.toContainEqual(expect.objectContaining({ id: 'copyright' }))
  })

  it('lets a page use another template and takes the override off when it is the page’s own', () => {
    const pages = withOverride(undefined, 3, 'blank')
    expect(pages).toEqual({ overrides: { 3: { template: 'blank' } } })
    expect(templateIdOf(pages, 3)).toBe('blank')
    expect(holdsMusic(pageTemplateOf(pages, 3))).toBe(false)
    expect(withOverride(pages, 3, 'default')).toBeUndefined()
  })

  it('reads only what it knows from a save', () => {
    const own: PageTemplate = {
      id: 'quiet',
      kind: 'custom',
      name: 'Quiet',
      frames: [{ id: 'music', kind: 'music', box: { top: 10 } }],
    }
    expect(
      savedLayoutPages({
        templates: [own, { id: 'Bad Id', kind: 'custom', frames: [] }],
        overrides: {
          2: { template: 'quiet' },
          0: { template: 'first' },
          4: { template: 'nowhere' },
        },
      }),
    ).toEqual({ templates: [own], overrides: { 2: { template: 'quiet' } } })
    expect(savedLayoutPages({ overrides: {} })).toBeUndefined()
    expect(knownTemplates({ templates: [own] }).map((each) => each.id)).toEqual([
      'first',
      'default',
      'title',
      'blank',
      'text',
      'staves',
      'quiet',
    ])
  })

  it('lays music on the pages whose template holds a music frame', () => {
    const laid = laidPages([['a', 'b'], ['c']], withOverride(undefined, 1, 'title'))
    expect(laid.map((page) => [page.number, page.template.id, page.items])).toEqual([
      [1, 'title', []],
      [2, 'default', ['a', 'b']],
      [3, 'default', ['c']],
    ])
    expect(withoutTitles(pageTemplateOf(undefined, 1)).frames.map((frame) => frame.id)).toEqual([
      'copyright',
      'music',
    ])
  })

  it('inserts a blank page and moves the templates of the pages after it along', () => {
    const quiet = withOverride(undefined, 3, 'title')
    const inserted = withInsertedPage(quiet, 2)
    expect(inserted).toEqual({
      overrides: { 2: { template: 'blank' }, 4: { template: 'title' } },
    })
    expect(withoutInsertedPage(inserted, 2)).toEqual(quiet)
  })

  it('keeps the first page of music first when a page is inserted before it', () => {
    const inserted = withInsertedPage(undefined, 1)
    expect(laidPages([['a'], ['b']], inserted).map((page) => page.template.id)).toEqual([
      'blank',
      'first',
      'default',
    ])
    expect(withoutInsertedPage(inserted, 1)).toBeUndefined()
  })

  it('lays inserted pages after the last bar, but none past a gap', () => {
    const after = withInsertedPage(withInsertedPage(undefined, 2), 5)
    expect(laidPages([['a']], after).map((page) => page.template.id)).toEqual(['first', 'blank'])
  })

  it('writes the frames as the engraver’s page head and foot, the page number a running number', () => {
    const heads = {
      first: frameTexts(pageTemplateOf(undefined, 1), FACTS, []),
      later: frameTexts(pageTemplateOf(undefined, 2), FACTS, []),
    }
    const written = runningHeads(heads, [])
    expect(written).toContain(
      '<pgHead func="first"><rend xml:id="pf-first-title" halign="center" valign="top" fontsize="231%">Romashki<lb/><rend fontsize="40%">\u00a0</rend></rend>',
    )
    expect(written).toContain(
      '<rend xml:id="pf-first-lyricist" halign="left" valign="bottom" fontsize="100%">Words: B<lb/>Translation: C</rend>',
    )
    expect(written).toContain(
      '<pgHead func="all"><rend xml:id="pf-all-page-outside" halign="right" valign="top" fontsize="77%"><num label="page">1</num></rend></pgHead>',
    )
    expect(written).toContain('<pgFoot func="first">')
    expect(written).not.toContain('<pgFoot func="all">')
  })

  it('rules blank staves over the whole frame, a brace for each grand staff', () => {
    const area = { width: 180, height: 270, staff: 7 }
    const [single] = blankStaves(pageTemplateOf(withOverride(undefined, 2, 'staves'), 2), area)
    expect(single?.lines.match(/H180/g)).toHaveLength(60)
    expect(single?.lines).toContain('M0 258H180')
    const grand = {
      id: 'own',
      kind: 'custom',
      frames: [{ id: 'a', kind: 'staves', box: { top: 0, bottom: 0 }, count: 24, grand: true }],
    } as const satisfies PageTemplate
    const [paper] = blankStaves(grand, area)
    expect(paper?.braces.match(/M/g)).toHaveLength(11)
  })

  it('adds a frame to a page with music without offering the title and page number to change', () => {
    const first = withAddedFrame(pageTemplateOf(undefined, 1), 'text')
    expect(editableFrames(pageTemplateOf(undefined, 1))).toEqual([])
    expect(editableFrames(first).map((frame) => frame.id)).toEqual(['added-1'])
    const pages = savedLayoutPages(withTemplate(undefined, first))
    expect(pageTemplateOf(pages, 1)).toEqual(first)
    expect(withoutTemplate(pages, 'first')).toBeUndefined()
  })

  it('keeps added words that name the title on a page whose title is typed in place', () => {
    const first = withAddedFrame(pageTemplateOf(undefined, 1), 'text')
    const named = withFrame(first, {
      id: 'added-1',
      kind: 'text',
      box: { left: 0, right: 0, bottom: 0 },
      text: 'From {@flowTitle@}',
    })
    expect(frameTexts(withoutTitles(named), FACTS, []).map((text) => text.lines)).toEqual([
      ['© 2026'],
      ['From Romashki'],
    ])
  })

  it('leaves a blank page where a deleted template of words stood', () => {
    const own = copiedTemplate(
      undefined,
      pageTemplateOf(withOverride(undefined, 2, 'text'), 2),
      'Preface',
    )
    const pages = withOverride(withTemplate(undefined, own), 2, own.id)
    expect(templateIdOf(pages, 2)).toBe(own.id)
    expect(templateIdOf(withoutTemplate(pages, own.id), 2)).toBe('blank')
  })
})

describe('a frame moved by hand', () => {
  const area = { width: 180, height: 280 }
  const words: PageFrame = { id: 'added-1', kind: 'text', box: { left: 0, right: 0, top: 12 } }
  const drawn = { height: 10, align: 'left' } as const

  it.each([
    ['down a little', { across: 4, down: 20.2 }, { box: { left: 0, right: 0, top: 32 } }],
    ['past the middle', { across: 0, down: 200 }, { box: { left: 0, right: 0, bottom: 58 } }],
    ['off the page', { across: 0, down: -90 }, { box: { left: 0, right: 0, top: 0 } }],
    ['to the centre', { across: 80, down: 0 }, { box: words.box, align: 'centre' }],
    ['far to the right', { across: 170, down: 0 }, { box: words.box, align: 'right' }],
  ])('keeps a text on the page when it goes %s', (_, move, kept) => {
    expect(movedFrame(words, move, area, drawn)).toEqual({ ...words, ...kept })
  })

  it.each([
    ['whole', undefined, 5, { top: 17, bottom: 7 }],
    ['whole, past the foot', undefined, 50, { top: 24, bottom: 0 }],
    ['by the top', 'top', 5, { top: 17, bottom: 12 }],
    ['by the bottom', 'bottom', -400, { top: 12, bottom: 258 }],
  ] as const)('moves blank staves %s', (_, edge, down, box) => {
    const staves: PageFrame = { id: 's', kind: 'staves', box: { top: 12, bottom: 12 } }
    expect(movedFrame(staves, { across: 0, down, edge }, area, drawn).box).toEqual(box)
  })
})

it('keeps the empty lines between paragraphs, and drops the lines of facts that are not known', () => {
  const text = '\nFirst verse\n\nSecond verse\n{@copyright@}\nEnd\n\n'
  const page: PageTemplate = {
    id: 'words',
    kind: 'custom',
    frames: [{ id: 'added-text-1', kind: 'text', box: { top: 12 }, text }],
  }
  const [frame] = frameTexts(page, { ...FACTS, copyright: undefined }, [])
  expect(frame?.lines).toEqual(['First verse', '', 'Second verse', 'End'])
})
