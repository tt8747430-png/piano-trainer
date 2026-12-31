import { expect, it } from 'vitest'
import { reasonsByName } from './reasons-by-name'

it('says each reason after the names it belongs to, as one sentence', () => {
  expect(
    reasonsByName([
      { label: 'Ноты' },
      { label: 'Текст', reason: 'Нужны слова песни' },
      { label: 'Схемы', reason: 'Нужны обозначения аккордов' },
      { label: 'Сетка', reason: 'Нужны обозначения аккордов' },
      { label: 'Запись', reason: 'MIDI-клавиатура не подключена' },
    ]),
  ).toBe(
    [
      'Текст: нужны слова песни',
      'Схемы, Сетка: нужны обозначения аккордов',
      'Запись: MIDI-клавиатура не подключена',
    ].join('\n'),
  )
})
