import type { Locale } from '@piano/ui/lib'
import { describe, expect, it } from 'vitest'
import { glossaryEntries, withGlossaryWords } from './glossary-words'

const section = (id: string, en: string, ru: string, everydayWordIn?: ('en' | 'ru')[]) => ({
  id,
  heading: { en, ru },
  text: { en: `What ${en} means`, ru: `Что значит ${ru}` },
  ...(everydayWordIn ? { everydayWordIn } : {}),
})
const GLOSSARY = [
  section('key', 'Key', 'Тональность', ['en']),
  section('key-signature', 'Key signature', 'Ключевые знаки'),
  section('whole-step', 'Whole tone', 'Тон'),
  section('root', 'Root', 'Основной тон'),
  section('chord', 'Chord', 'Аккорд'),
  section('beat', 'Beat', 'Доля'),
]
const linked = (text: string, locale: Locale, told = new Set<string>()) =>
  withGlossaryWords(text, glossaryEntries(GLOSSARY, locale), locale, told).flatMap((part) =>
    typeof part === 'string' ? [] : [`${part.entry.id}: ${part.words}`],
  )

describe('glossary words in a lesson’s text', () => {
  it('finds the longest term, in the plural too, and leaves out everyday words', () => {
    expect(linked('Press a key. The key signatures name two chords.', 'en')).toEqual([
      'key-signature: key signatures',
      'chord: chords',
    ])
  })

  it('finds Russian words in their cases', () => {
    expect(linked('Начните аккордами с основного тона.', 'ru')).toEqual([
      'chord: аккордами',
      'root: основного тона',
    ])
  })

  it('leaves a word that only begins like a term', () => {
    expect(linked('Бас звучит долго, до последней доли.', 'ru')).toEqual(['beat: доли'])
  })

  it('links a term once, and never a part of a longer one', () => {
    expect(linked('Основной тон внизу, основной тон вверху.', 'ru')).toEqual(['root: Основной тон'])
  })

  it('keeps every letter of the text', () => {
    const text = 'Chords — and a chord, (chords)!'
    const parts = withGlossaryWords(text, glossaryEntries(GLOSSARY, 'en'), 'en', new Set())
    expect(parts.map((part) => (typeof part === 'string' ? part : part.words)).join('')).toBe(text)
  })
})
