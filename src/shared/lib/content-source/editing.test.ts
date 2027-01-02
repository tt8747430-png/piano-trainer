import { describe, expect, it } from 'vitest'
import type { Catalog } from './catalog'
import {
  alignCatalogs,
  fitsPlaceholders,
  fuzzyCounts,
  insertPlaceholder,
  memoryFor,
  mergedCatalog,
  placeholdersOf,
  problemOfRefusal,
  rememberedOf,
  sourceProblems,
  wordDiff,
} from './editing'
import { extractSegments } from './read-source'

const lesson = (body: string) => `---
id: "triads"
title: "Triads"
---

${body}
`

const ONE = 'Stack two thirds on a root and you have a triad.'
const TWO = 'A triad turned upside down is an inversion.'

function translated(source: string): Catalog {
  const read = extractSegments(source, { ru: {} })
  if (!read.ok) throw new Error(read.problem)
  return Object.fromEntries(
    read.value.map(({ hash, context, src }) => [
      hash,
      { context, src, tgt: `ru ${src}`, state: 'translated' as const },
    ]),
  )
}

describe('the fuzzy count on save', () => {
  it('counts each text a changed English turns fuzzy, and no other', () => {
    const before = lesson(`${ONE}\n\n${TWO}`)
    const after = lesson(`Stack two thirds on a root and you have a triad!\n\n${TWO}`)
    const kept = { ru: translated(before) }
    const read = alignCatalogs(before, after, kept)
    if (!read.ok) throw new Error(read.problem)
    expect(fuzzyCounts(kept, read.value)).toEqual({ ru: 1 })
    expect(Object.values(read.value.ru).map(({ state }) => state)).toEqual(
      expect.arrayContaining(['translated', 'fuzzy', 'obsolete']),
    )
  })

  it('counts nothing when only the order of the texts changed', () => {
    const before = lesson(`${ONE}\n\n${TWO}`)
    const after = lesson(`${TWO}\n\n${ONE}`)
    const kept = { ru: translated(before) }
    const read = alignCatalogs(before, after, kept)
    expect(read.ok && fuzzyCounts(kept, read.value).ru).toBe(0)
  })

  it('does not count a text that was fuzzy already', () => {
    const entry = { context: 'text', src: ONE, tgt: 'ru', state: 'fuzzy' as const, prev_src: TWO }
    expect(fuzzyCounts({ ru: { a: entry } }, { ru: { a: entry } }).ru).toBe(0)
    expect(fuzzyCounts({ ru: {} }, { ru: { a: entry } }).ru).toBe(1)
  })

  it('refuses a source that does not read, with its line', () => {
    const read = alignCatalogs(lesson(ONE), lesson('{% staff clef="treble" /%}'), { ru: {} })
    expect(read.ok).toBe(false)
    expect(problemOfRefusal(read)?.line).toBe(6)
  })
})

describe('placeholders', () => {
  const src = 'Play <1/> then <2>the next one</2>.'
  const shown = new Map([[1, 'E4']])

  it('lists each placeholder with what it shows', () => {
    expect(placeholdersOf(src, shown)).toEqual([
      { n: 1, pair: false, shown: 'E4' },
      { n: 2, pair: true, shown: 'the next one' },
    ])
  })

  it('inserts a lone placeholder at the caret, replacing the selection', () => {
    expect(insertPlaceholder('Сыграйте , затем', 9, 9, { n: 1, pair: false })).toEqual({
      text: 'Сыграйте <1/>, затем',
      from: 13,
      to: 13,
    })
  })

  it('wraps the selection in a pair and keeps it selected', () => {
    expect(insertPlaceholder('затем следующую', 6, 15, { n: 2, pair: true })).toEqual({
      text: 'затем <2>следующую</2>',
      from: 9,
      to: 18,
    })
  })

  it('refuses a translation that drops, repeats or adds a placeholder', () => {
    expect(fitsPlaceholders(src, 'Сыграйте <1/>, затем <2>следующую</2>.')).toBe(true)
    expect(fitsPlaceholders(src, '')).toBe(true)
    expect(fitsPlaceholders(src, 'Сыграйте <1/>, затем следующую.')).toBe(false)
    expect(fitsPlaceholders(src, 'Сыграйте <1/> <1/>, затем <2>следующую</2>.')).toBe(false)
    expect(fitsPlaceholders(src, 'Сыграйте <1/> <3/>, затем <2>следующую</2>.')).toBe(false)
    expect(fitsPlaceholders(src, 'Сыграйте <1/>, затем <2>следующую.')).toBe(false)
  })
})

describe('the translation memory', () => {
  const memory = [
    { srcHash: 'a', src: 'In every key', tgt: 'В любой тональности' },
    { srcHash: 'b', src: 'In every major key', tgt: 'В любой мажорной тональности' },
    { srcHash: 'c', src: 'Something else entirely', tgt: 'Совсем другое' },
    { srcHash: 'd', src: 'In every key!', tgt: 'В любой тональности' },
    { srcHash: 'e', src: 'In every key.', tgt: '' },
  ]

  it('suggests the closest translations first, each once, never an empty one', () => {
    expect(memoryFor('In every key', memory).map(({ tgt, score }) => [tgt, score])).toEqual([
      ['В любой тональности', 1],
      ['В любой мажорной тональности', expect.closeTo(0.8, 1)],
    ])
  })

  it('suggests nothing under the fuzzy threshold', () => {
    expect(memoryFor('Play the scale slowly', memory)).toEqual([])
  })

  it('remembers only what is translated', () => {
    const catalog: Catalog = {
      a: { context: 'text', src: ONE, tgt: 'ru', state: 'translated' },
      b: { context: 'text', src: TWO, tgt: 'ru', state: 'fuzzy', prev_src: ONE },
      c: { context: 'text', src: 'x', tgt: '', state: 'untranslated' },
    }
    expect(rememberedOf(catalog).map(({ src }) => src)).toEqual([ONE])
  })

  it('remembers a text that stands in two places once', () => {
    const entry = { context: 'text', src: ONE, tgt: 'Раз.', state: 'translated' } as const
    expect(rememberedOf({ a: entry, b: { ...entry, tgt: 'Один.' } })).toMatchObject([
      { src: ONE, tgt: 'Один.' },
    ])
  })
})

describe('the fuzzy diff', () => {
  it('marks the words gone and the words new', () => {
    expect(wordDiff('climbs in whole steps.', 'climbs in half steps.')).toEqual([
      { text: 'climbs in ', change: 'same' },
      { text: 'half', change: 'new' },
      { text: 'whole', change: 'gone' },
      { text: ' steps.', change: 'same' },
    ])
  })
})

describe('the problems shown in the editor', () => {
  it('names a missing attribute on its line', () => {
    expect(sourceProblems(lesson('{% staff clef="treble" /%}'))).toEqual([
      { line: 6, id: 'attribute-missing-required', message: "Missing required attribute: 'notes'" },
    ])
  })
})

describe('a PO file brought in', () => {
  const own: Catalog = {
    a: { context: 'text', src: ONE, tgt: '', state: 'untranslated' },
    b: { context: 'text', src: TWO, tgt: 'old', state: 'fuzzy', prev_src: ONE },
  }

  it('takes the translations of this item’s texts and drops what is no longer fuzzy', () => {
    const read = mergedCatalog(own, {
      a: { context: 'text', src: ONE, tgt: 'новый', state: 'translated' },
      b: { context: 'text', src: TWO, tgt: 'исправлено', state: 'translated' },
      z: { context: 'text', src: 'other', tgt: 'другое', state: 'translated' },
    })
    expect(read).toEqual({
      ok: true,
      value: {
        a: { context: 'text', src: ONE, tgt: 'новый', state: 'translated' },
        b: { context: 'text', src: TWO, tgt: 'исправлено', state: 'translated' },
      },
    })
  })

  it('keeps a translation the file leaves empty', () => {
    const read = mergedCatalog(own, {
      b: { context: 'text', src: TWO, tgt: '', state: 'untranslated' },
    })
    expect(read).toEqual({ ok: true, value: own })
  })

  it('refuses a file with none of this item’s texts', () => {
    expect(mergedCatalog(own, {}).ok).toBe(false)
  })
})
