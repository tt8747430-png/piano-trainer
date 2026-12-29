import { describe, expect, it } from 'vitest'
import { english } from './english'
import { NAMESPACES } from './index'

const russianFiles = import.meta.glob<{ readonly default: object }>('./locales/ru/*.json', {
  eager: true,
})
const russian = Object.fromEntries(
  Object.entries(russianFiles).map(([path, module]) => [
    path.replace(/^.*\/(\w+)\.json$/, '$1'),
    module.default,
  ]),
)

const wordsOf = (words: object, prefix = ''): [string, string][] =>
  Object.entries(words).flatMap(([key, value]: [string, unknown]): [string, string][] =>
    typeof value === 'string'
      ? [[prefix + key, value]]
      : typeof value === 'object' && value !== null
        ? wordsOf(value, `${prefix}${key}.`)
        : [],
  )
const PLURAL = /_(zero|one|two|few|many|other)$/
const plain = (key: string) => key.replace(PLURAL, '')
const slots = (text: string) =>
  [...text.matchAll(/{{\s*(\w+)/g)].flatMap((m) => (m[1] ? [m[1]] : [])).sort()

const en = new Map(wordsOf(english))
const ru = new Map(wordsOf(russian))

describe('the locales', () => {
  it('name every namespace the app loads, in JSON per language', () => {
    expect(Object.keys(english).sort()).toEqual([...NAMESPACES].sort())
    expect(Object.keys(russian).sort()).toEqual([...NAMESPACES].sort())
  })

  it('give Russian every English word, and no word English lacks', () => {
    const russianKeys = new Set([...ru.keys()].map(plain))
    const englishKeys = new Set([...en.keys()].map(plain))
    expect([...englishKeys].filter((key) => !russianKeys.has(key))).toEqual([])
    expect([...russianKeys].filter((key) => !englishKeys.has(key))).toEqual([])
  })

  it('give every Russian plural exactly the forms Russian has', () => {
    const forms = (type: Intl.PluralRuleType) =>
      new Intl.PluralRules('ru', { type }).resolvedOptions().pluralCategories
    const plurals = new Set([...ru.keys()].filter((key) => PLURAL.test(key)).map(plain))
    const wrong = [...plurals].flatMap((key) => {
      const wanted = forms(key.endsWith('_ordinal') ? 'ordinal' : 'cardinal').map(
        (form) => `${key}_${form}`,
      )
      const found = [...ru.keys()].filter(
        (each) => PLURAL.test(each) && plain(each) === key && !each.endsWith('_zero'),
      )
      return [
        ...wanted.filter((each) => !ru.has(each)),
        ...found.filter((each) => !wanted.includes(each)),
      ]
    })
    expect(wrong).toEqual([])
  })

  it('keep English’s placeholders in Russian', () => {
    const englishSlots = new Map<string, string[]>()
    for (const [key, text] of en)
      englishSlots.set(plain(key), [...(englishSlots.get(plain(key)) ?? []), ...slots(text)])
    const wrong = [...ru].filter(([key, text]) => {
      const wanted = englishSlots.get(plain(key))
      return wanted !== undefined && slots(text).some((slot) => !wanted.includes(slot))
    })
    expect(wrong.map(([key]) => key)).toEqual([])
  })

  it('keep a Russian dash on the line of the word before it', () => {
    expect([...ru].filter(([, text]) => / [–—] /.test(text)).map(([key]) => key)).toEqual([])
  })

  it('keep a short Russian preposition on the line of the value after it', () => {
    const parted = /(?<!\p{L})(из|от|на|до|по|за|[вскуо]) \{\{/iu
    expect([...ru].filter(([, text]) => parted.test(text)).map(([key]) => key)).toEqual([])
  })
})
