import Markdoc from '@markdoc/markdoc'
import { describe, expect, it } from 'vitest'
import { inlineText } from '@/shared/lib/inline-markup'
import type { Catalog } from './catalog'
import { alignCatalogs } from './editing'
import { readPo, writePo } from './po'
import { extractSegments, readSource } from './read-source'
import { segmentHash, type Segment } from './segment'
import { MARKDOC_CONFIG } from './tags'
import { writeSource } from './write-source'

const lesson = (body: string) => `---
id: "triads"
title: "Triads"
summary: "Three notes a third apart."
---

${body}
`

function segmentsOf(source: string): readonly Segment[] {
  const read = extractSegments(source, { ru: {} })
  if (!read.ok) throw new Error(read.problem)
  return read.value
}

function aligned(previous: string, next: string, catalog: Catalog): Catalog {
  const read = alignCatalogs(previous, next, { ru: catalog })
  if (!read.ok) throw new Error(read.problem)
  return read.value.ru
}

const translatedFrom = (source: string, tgt: (src: string) => string): Catalog =>
  Object.fromEntries(
    segmentsOf(source).map(({ hash, context, src }) => [
      hash,
      { context, src, tgt: tgt(src), state: 'translated' as const },
    ]),
  )

const ONE = 'Stack two thirds on a root and you have a triad.'
const TWO = 'A major triad has a major third below a minor third.'
const THREE = 'Each triad of a major key takes its notes from the scale.'

describe('extractSegments', () => {
  it('reads the front matter, headings, paragraphs, items and text attributes in order', () => {
    const source = lesson(`## Build it

**Root first** then the third.

{% steps %}
1. Find the root.
2. Add the third.
{% /steps %}

{% link title="Triads in the Player" opens="player" numerals="I IV V" key="C" /%}`)
    expect(segmentsOf(source).map(({ context, src }) => [context, src])).toEqual([
      ['title', 'Triads'],
      ['summary', 'Three notes a third apart.'],
      ['heading', 'Build it'],
      ['lead', 'Root first'],
      ['text', 'then the third.'],
      ['steps', 'Find the root.'],
      ['steps', 'Add the third.'],
      ['link.title', 'Triads in the Player'],
    ])
  })

  it('turns inline tags into numbered placeholders', () => {
    const source = lesson(`## Hear it

Play {% ref kind="lesson" id="intervals" %}this {% chord "Dm7" /%} chord{% /ref %} then {% note "C4" /%}.`)
    expect(segmentsOf(source).at(-1)?.src).toBe('Play <1>this <2/> chord</1> then <3/>.')
  })

  it('keys a segment by its text and context, not by its place or spacing', () => {
    const [heading] = segmentsOf(lesson(`## A  triad\n\nA triad`)).slice(2)
    const [, text] = segmentsOf(lesson(`## Other\n\nA triad`)).slice(2)
    expect(heading?.hash).toBe(segmentHash('heading', 'A triad'))
    expect(text?.hash).toBe(segmentHash('text', 'A triad'))
    expect(heading?.hash).not.toBe(text?.hash)
  })
})

describe('alignCatalogs', () => {
  const before = lesson(`## Triads\n\n${ONE}\n\n${TWO}\n\n${THREE}`)
  const catalog = translatedFrom(before, (src) => `ru: ${src}`)
  const entryFor = (result: Catalog, context: string, src: string) =>
    result[segmentHash(context, src)]

  it('keeps a translation whose English is unchanged', () => {
    const result = aligned(before, before, catalog)
    expect(entryFor(result, 'text', TWO)).toEqual({
      context: 'text',
      src: TWO,
      tgt: `ru: ${TWO}`,
      state: 'translated',
    })
  })

  it('lends the closest old translation as fuzzy, with the old English as prev_src', () => {
    const edited = 'A major triad has a major third under a minor third.'
    const result = aligned(before, lesson(`## Triads\n\n${ONE}\n\n${edited}\n\n${THREE}`), catalog)
    expect(entryFor(result, 'text', edited)).toEqual({
      context: 'text',
      src: edited,
      tgt: `ru: ${TWO}`,
      state: 'fuzzy',
      prev_src: TWO,
    })
  })

  describe('a guess nobody has checked', () => {
    const edited = 'A major triad has a major third under a minor third.'
    const once = lesson(`## Triads\n\n${ONE}\n\n${edited}\n\n${THREE}`)
    const guessed = aligned(before, once, catalog)

    it('is still a guess when its English goes and comes back', () => {
      const without = lesson(`## Triads\n\n${ONE}\n\n${THREE}`)
      const result = aligned(without, once, aligned(once, without, guessed))
      expect(entryFor(result, 'text', edited)).toMatchObject({ state: 'fuzzy', prev_src: TWO })
    })

    it('keeps the English it was translated from through a second edit', () => {
      const again = 'A major triad has a major third under one minor third.'
      const twice = lesson(`## Triads\n\n${ONE}\n\n${again}\n\n${THREE}`)
      const result = aligned(once, twice, guessed)
      expect(entryFor(result, 'text', again)).toMatchObject({
        tgt: `ru: ${TWO}`,
        state: 'fuzzy',
        prev_src: TWO,
      })
    })
  })

  it('keeps what is gone as obsolete and leaves new text untranslated', () => {
    const fresh = 'Inversions come next.'
    const result = aligned(before, lesson(`## Triads\n\n${ONE}\n\n${fresh}`), catalog)
    expect(entryFor(result, 'text', TWO)?.state).toBe('obsolete')
    expect(entryFor(result, 'text', THREE)?.state).toBe('obsolete')
    expect(entryFor(result, 'text', fresh)).toEqual({
      context: 'text',
      src: fresh,
      tgt: '',
      state: 'untranslated',
    })
  })

  it('keeps every translation when paragraphs are reordered', () => {
    const result = aligned(before, lesson(`## Triads\n\n${THREE}\n\n${ONE}\n\n${TWO}`), catalog)
    expect(Object.values(result).map(({ state }) => state)).toEqual(
      Array.from({ length: 6 }, () => 'translated'),
    )
  })

  it('prefers the old segment in the same place when two are as close', () => {
    const first = 'Play the triad in C major with the right hand.'
    const second = 'Play the triad in G major with the right hand.'
    const old = lesson(`## Triads\n\n${first}\n\n${second}`)
    const edited = 'Play the triad in D major with the right hand.'
    const result = aligned(old, lesson(`## Triads\n\n${first}\n\n${edited}`), {
      ...translatedFrom(old, (src) => `ru: ${src}`),
    })
    expect(entryFor(result, 'text', edited)?.prev_src).toBe(second)
  })

  it('splits a paragraph into a fuzzy half, an untranslated half and an obsolete whole', () => {
    const long = 'A triad stacks two thirds on its root, and the root names the chord'
    const short = 'Say it aloud.'
    const old = lesson(`## Triads\n\n${long}. ${short}`)
    const result = aligned(old, lesson(`## Triads\n\n${long}.\n\n${short}`), {
      ...translatedFrom(old, (src) => `ru: ${src}`),
    })
    expect(entryFor(result, 'text', `${long}.`)).toMatchObject({
      state: 'fuzzy',
      prev_src: `${long}. ${short}`,
    })
    expect(entryFor(result, 'text', short)?.state).toBe('untranslated')
    expect(entryFor(result, 'text', `${long}. ${short}`)?.state).toBe('obsolete')
  })
})

describe('placeholders', () => {
  const source = lesson(`## Hear it\n\nPlay {% chord "Dm7" /%} then {% chord "G7" /%}.`)
  const text = 'Play <1/> then <2/>.'
  const hash = segmentHash('text', text)
  const withTarget = (tgt: string): Catalog => ({
    [hash]: { context: 'text', src: text, tgt, state: 'translated' },
  })

  it('compiles a translation with its placeholders filled', () => {
    const read = readSource(source, { ru: withTarget('Сыграйте <1/>, затем <2/>.') })
    expect(read.ok && read.value.body[1]).toMatchObject({
      text: { en: 'Play Dm7 then G7.', ru: 'Сыграйте Dm7, затем G7.' },
    })
  })

  it.each(['Сыграйте <1/>.', 'Сыграйте <1/>, <2/> и <3/>.', 'Сыграйте <1>это</1> и <2/>.'])(
    'refuses %s',
    (tgt) => {
      expect(readSource(source, { ru: withTarget(tgt) })).toMatchObject({ ok: false })
      expect(readPo(writePo(withTarget(tgt), 'ru'))).toMatchObject({ ok: false, field: hash })
    },
  )

  it('refuses tags crossing in the translation', () => {
    const paired = 'See <1>the <2>root</2></1>.'
    const catalog: Catalog = {
      [segmentHash('text', paired)]: {
        context: 'text',
        src: paired,
        tgt: 'См. <1>основной <2>тон</1></2>.',
        state: 'translated',
      },
    }
    expect(readPo(writePo(catalog, 'ru'))).toMatchObject({ ok: false })
  })
})

describe('PO', () => {
  const catalog: Catalog = {
    [segmentHash('heading', 'Triads')]: {
      context: 'heading',
      src: 'Triads',
      tgt: 'Трезвучия',
      state: 'translated',
    },
    [segmentHash('text', 'Play <1/> "then" \\ rest.')]: {
      context: 'text',
      src: 'Play <1/> "then" \\ rest.',
      tgt: 'Сыграйте <1/> «затем»\tпауза.',
      state: 'fuzzy',
      prev_src: 'Play <1/> now.',
    },
    [segmentHash('steps', 'Add the fifth.')]: {
      context: 'steps',
      src: 'Add the fifth.',
      tgt: '',
      state: 'untranslated',
    },
    [segmentHash('link.title', 'Old link')]: {
      context: 'link.title',
      src: 'Old link',
      tgt: 'Старая ссылка',
      state: 'obsolete',
      prev_src: 'Older link',
    },
  }

  it('writes and reads a catalog back as it was', () => {
    expect(readPo(writePo(catalog, 'ru'))).toEqual({ ok: true, value: catalog })
  })

  it('writes msgctxt as the hash and the old English as #|', () => {
    const po = writePo(catalog, 'ru')
    expect(po).toContain(
      `#, fuzzy\n#| msgid "Play <1/> now."\nmsgctxt "${segmentHash('text', 'Play <1/> "then" \\ rest.')}"`,
    )
    expect(po).toContain('#~ msgid "Old link"')
  })

  it('reads a file saved by another editor: a mark at its start, other line ends, wrapped old text', () => {
    const po = writePo(catalog, 'ru')
      .replace('#| msgid "Play <1/> now."', '#| msgid ""\n#| "Play <1/> "\n#| "now."')
      .replace('#~ msgid "Old link"', '#~ msgid ""\n#~ "Old "\n#~ "link"')
      .replaceAll('\n', '\r\n')
    expect(readPo(`\uFEFF${po}`)).toEqual({ ok: true, value: catalog })
  })

  it('refuses an entry whose English was edited in the file', () => {
    const po = writePo(catalog, 'ru').replace('msgid "Triads"', 'msgid "Chords"')
    expect(readPo(po)).toMatchObject({ ok: false, field: segmentHash('heading', 'Triads') })
  })
})

describe('the tag schemas', () => {
  const errors = (body: string) =>
    Markdoc.validate(Markdoc.parse(lesson(body)), MARKDOC_CONFIG).map(({ error }) => error.message)

  it('pass a lesson written with them', () => {
    expect(
      errors(`## Scales

{% scale root="D" scale="dorian" /%}

Play {% chord "Dm7" /%}.`),
    ).toEqual([])
  })

  it.each([
    ['an attribute no tag declares', '{% scale root="D" scale="dorian" colour="red" /%}'],
    ['a value of the wrong type', '{% chord symbols="Dm7" /%}'],
    ['a missing attribute', '{% scale root="D" /%}'],
    ['a block attribute on an inline tag', 'Play {% chord "Dm7" apart=true /%}.'],
    ['a tag no schema declares', '{% tuner /%}'],
  ])('refuse %s', (_, body) => {
    expect(errors(`## Scales\n\n${body}`)).not.toEqual([])
    expect(readSource(lesson(`## Scales\n\n${body}`), { ru: {} })).toMatchObject({ ok: false })
  })
})

describe('writeSource', () => {
  it('wraps chord symbols as inline tags only when both languages carry them', () => {
    const { source, catalog } = writeSource({
      front: { id: 'x' },
      texts: {},
      body: [
        {
          kind: 'paragraph',
          text: { en: 'C6 stands for CMaj7.', ru: 'C6 заменяет CMaj7.' },
          data: {},
        },
        { kind: 'paragraph', text: { en: 'Play Am now.', ru: 'Сыграйте ля минор.' }, data: {} },
        {
          kind: 'paragraph',
          text: { en: 'Middle C is C4.', ru: 'До первой октавы — C4.' },
          data: {},
        },
      ],
    })
    expect(source).toContain('{% chord "C6" /%} stands for {% chord "CMaj7" /%}.')
    expect(source).toContain('\nPlay Am now.\n')
    expect(source).toContain('Middle C is {% note "C4" /%}.')
    expect(Object.values(catalog).map(({ src, tgt }) => [src, tgt])).toEqual([
      ['<1/> stands for <2/>.', '<1/> заменяет <2/>.'],
      ['Play Am now.', 'Сыграйте ля минор.'],
      ['Middle C is <1/>.', 'До первой октавы — <1/>.'],
    ])
  })

  it('reads a bold opening back as bold words when the line has no lead', () => {
    const body = [
      { kind: 'paragraph', text: { en: '**Octave** means eight.', ru: 'Октава.' }, data: {} },
    ] as const
    const { source, catalog } = writeSource({ front: { id: 'x' }, texts: {}, body })
    const read = readSource(source, { ru: catalog })
    expect(read.ok && read.value.body).toEqual(body)
  })

  it('escapes Markdown so plain text reads back as written', () => {
    const plain = '# 1. *not* _bold_ [x] <b> {% y %} & | ~ \\ `code`'
    const line = inlineText([{ text: plain }])
    const body = [
      { kind: 'heading', text: { en: plain, ru: plain }, data: {} },
      { kind: 'paragraph', text: { en: line, ru: line }, data: {} },
    ] as const
    const { source, catalog } = writeSource({ front: { id: 'x' }, texts: {}, body })
    const read = readSource(source, { ru: catalog })
    expect(read.ok && read.value.body).toEqual(body)
  })

  it('keeps two translations of the same words apart, through an edit elsewhere too', () => {
    const said = (en: string, ru: string) =>
      ({ kind: 'paragraph', text: { en, ru }, data: {} }) as const
    const body = [said('Third', 'Третий'), said('Third', 'Терция'), said('Third', 'Третий')]
    const { source, catalog } = writeSource({ front: { id: 'x' }, texts: {}, body })
    const read = readSource(source, { ru: catalog })
    expect(read.ok && read.value.body).toEqual(body)
    expect(aligned(source, `${source}\nPlay it.\n`, catalog)).toMatchObject(catalog)
  })
})
