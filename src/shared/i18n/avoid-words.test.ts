import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const LOCALES = resolve(import.meta.dirname, 'locales')

const AVOIDED = [
  'Between two chords',
  'Между двумя аккордами',
  'Move smoothly',
  'Плавный переход',
  'Starting position',
  'Начальное положение',
  'Lead into each chord',
  'Подвести к каждому аккорду',
  'Function',
  'Pulsing chords',
  'Who wrote it',
  'Arrows: how the bass moves',
  'Стрелки: как идёт бас',
  'Вторичные доминанты',
]

const escaped = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function localeFiles(): string[] {
  return readdirSync(LOCALES).flatMap((locale) =>
    readdirSync(join(LOCALES, locale)).map((file) => join(LOCALES, locale, file)),
  )
}

describe('the app says the musician’s word (A6)', () => {
  it('uses none of them in a locale file', () => {
    const found = localeFiles().flatMap((file) => {
      const text = readFileSync(file, 'utf8')
      return AVOIDED.filter((phrase) => new RegExp(`['\`]${escaped(phrase)}['\`]`).test(text)).map(
        (phrase) => `${file.slice(LOCALES.length + 1)}: ${phrase}`,
      )
    })
    expect(found).toEqual([])
  })
})
