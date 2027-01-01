import { LOCALES, type Locale, type LocalText } from '@piano/ui/lib'
import type { LessonBlock } from '@/entities/lesson'
import { inEveryLocale } from '@/shared/i18n'
import {
  boldOpening,
  inlineParts,
  inlineText,
  literalInline,
  type BoldOpening,
} from '@/shared/lib/inline-markup'

type TextBlock = Extract<LessonBlock, { kind: 'text' }>

const plainWords = (marked: string): string =>
  inlineParts(marked)
    .map((part) => part.text)
    .join('')

export const markedOf = (plain: LocalText): LocalText =>
  inEveryLocale((locale) => literalInline(plain[locale]))

export const plainOf = (marked: LocalText): LocalText =>
  inEveryLocale((locale) => plainWords(marked[locale]))

const joinedWords = (words: readonly string[]): string =>
  words.filter((each) => each !== '').join(' ')

export const joinedText = (texts: readonly LocalText[]): LocalText =>
  inEveryLocale((locale) => joinedWords(texts.map((each) => each[locale])))

export const isBlank = (text: LocalText): boolean => LOCALES.every((locale) => text[locale] === '')

export const wordsOfText = ({ lead, text }: TextBlock): LocalText =>
  lead
    ? inEveryLocale((locale) =>
        joinedWords([inlineText([{ text: lead[locale], bold: true }]), text[locale]]),
      )
    : text

const NO_WORDS: BoldOpening = { lead: '', text: '' }

export function textBlockOf(words: LocalText): TextBlock {
  const openings = (locale: Locale) =>
    words[locale] === '' ? NO_WORDS : boldOpening(words[locale])
  const [en, ru] = [openings('en'), openings('ru')]
  return en && ru && !isBlank(words)
    ? {
        kind: 'text',
        lead: { en: en.lead, ru: ru.lead },
        text: { en: en.text, ru: ru.text },
      }
    : { kind: 'text', text: words }
}
