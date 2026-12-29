import { expect, it } from 'vitest'
import en from '@/shared/i18n/locales/en/learn.json'
import ru from '@/shared/i18n/locales/ru/learn.json'

it.each([
  ['en', en],
  ['ru', ru],
])('names no ribbon group as a block is named: %s', (_locale, { edit }) => {
  const blocks = new Set<string>([
    ...Object.values(edit.doc.kinds),
    ...Object.values(edit.blocks).filter((name) => typeof name === 'string'),
  ])
  const { home: _home, insert: _insert, ...groups } = edit.doc.ribbon
  expect(Object.values(groups).filter((name) => blocks.has(name))).toEqual([])
})
