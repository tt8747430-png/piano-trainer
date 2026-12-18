import { describe, expect, it } from 'vitest'
import { PARAGRAPH_STYLE_IDS } from '@/shared/lib/notation'
import { editor as en } from '@/shared/i18n/locales/en/editor'
import { editor as ru } from '@/shared/i18n/locales/ru/editor'
import { namedParagraph, NAMED_PARAGRAPHS } from './paragraph-names'

describe('the paragraph styles’ names', () => {
  it('names every built-in paragraph style in English and Russian', () => {
    expect(PARAGRAPH_STYLE_IDS.map(namedParagraph)).not.toContain(undefined)
    for (const key of NAMED_PARAGRAPHS) {
      expect(en.words.paragraphStyles[key]).toBeTruthy()
      expect(ru.words.paragraphStyles[key]).toBeTruthy()
    }
  })
})
