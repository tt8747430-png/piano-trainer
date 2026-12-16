import * as v from 'valibot'
import type { LocalText } from '@/shared/i18n/local-text'

const written = v.pipe(v.string(), v.regex(/\S/, 'Expected written text but received an empty one'))

export const localText: v.GenericSchema<unknown, LocalText> = v.strictObject({
  en: v.string(),
  ru: v.string(),
})

export const writtenText: v.GenericSchema<unknown, LocalText> = v.strictObject({
  en: written,
  ru: written,
})

export const filledText = written

export const textFor = (published: boolean): v.GenericSchema<unknown, LocalText> =>
  published ? writtenText : localText
