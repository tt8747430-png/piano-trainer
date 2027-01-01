import { describe, expect, it } from 'vitest'
import { createSettingsStore } from '@/entities/settings'
import { createMemoryStorage } from '@/shared/lib'
import { setLocale } from './set-preferences'

const started = (language: string) =>
  createSettingsStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
    languages: [language],
    finePointer: true,
  })
const naming = (store: ReturnType<typeof started>) => store.getState().keyboard.noteNaming

describe("note names in the learner's language", () => {
  it('start as syllables in Russian and as letters in English', () => {
    expect(naming(started('ru-RU'))).toBe('syllables')
    expect(naming(started('en-GB'))).toBe('letters')
  })

  it('follow a change of language', () => {
    const store = started('en-GB')
    setLocale(store, 'ru')
    expect(naming(store)).toBe('syllables')
    setLocale(store, 'en')
    expect(naming(store)).toBe('letters')
  })

  it('stay as the learner chose them', () => {
    const store = started('ru-RU')
    store.setState(({ keyboard }) => ({ keyboard: { ...keyboard, noteNaming: 'german' } }))
    setLocale(store, 'en')
    expect(naming(store)).toBe('german')
  })
})
