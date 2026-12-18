import { describe, expect, it } from 'vitest'
import { parseDocument } from './document-schema'

const text = (en: string, ru: string) => ({ en, ru })

describe('parseDocument', () => {
  it('reads a page of sections with its date', () => {
    const row = {
      id: 'terms',
      updated: '2026-12-16',
      sections: [
        {
          id: 'use',
          heading: text('Using the app', 'Пользование'),
          text: text('Free.', 'Бесплатно.'),
        },
      ],
    }
    expect(parseDocument('terms', row)).toStrictEqual({ ok: true, value: row })
  })

  it('reads the guide’s steps and the credits', () => {
    const row = {
      id: 'guide',
      sections: [{ id: 'songs', heading: text('Songs', 'Песни'), steps: [text('One.', 'Раз.')] }],
      credits: [
        {
          name: 'Verovio',
          for: text('Music engraving', 'Нотная графика'),
          licence: text('LGPL-3.0', 'LGPL-3.0'),
        },
      ],
    }
    expect(parseDocument('guide', row).ok).toBe(true)
  })

  it('refuses a section heading left untranslated, and a date that is not one', () => {
    const section = { id: 'use', heading: text('Using the app', '') }
    expect(parseDocument('terms', { id: 'terms', sections: [section] }).ok).toBe(false)
    expect(parseDocument('terms', { id: 'terms', updated: '16.12.2026', sections: [] }).ok).toBe(
      false,
    )
  })
})
