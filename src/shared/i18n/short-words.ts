import { shortWordsJoined } from '@piano/ui/lib'

const COUNTED = /(?<=\{\{count\}\}) (?=[а-яё]{3})/gu

const joined = (value: unknown): unknown =>
  typeof value === 'string'
    ? shortWordsJoined(value).replace(COUNTED, '\u00a0')
    : typeof value === 'object' && value !== null
      ? withShortWordsJoined(value)
      : value

export const withShortWordsJoined = (words: object): object =>
  Object.fromEntries(Object.entries(words).map(([key, value]) => [key, joined(value)]))
