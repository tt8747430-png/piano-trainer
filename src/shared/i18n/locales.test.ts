import { describe, expect, it } from 'vitest'
import { NAMESPACES } from './index'
import { en } from './locales/en'
import { ru } from './locales/ru'

const keysOf = (words: object, prefix = ''): string[] =>
  Object.entries(words).flatMap(([key, value]: [string, unknown]) =>
    typeof value === 'string'
      ? [prefix + key]
      : typeof value === 'object' && value !== null
        ? keysOf(value, `${prefix}${key}.`)
        : [],
  )
const plain = (key: string) => key.replace(/_(zero|one|two|few|many|other)$/, '')

describe('the locales', () => {
  it('name every namespace the app loads', () => {
    expect(Object.keys(en).sort()).toEqual([...NAMESPACES].sort())
    expect(Object.keys(ru).sort()).toEqual([...NAMESPACES].sort())
  })

  it('give Russian every English word', () => {
    const russian = new Set(keysOf(ru).map(plain))
    expect(
      keysOf(en)
        .map(plain)
        .filter((key) => !russian.has(key)),
    ).toEqual([])
  })
})
