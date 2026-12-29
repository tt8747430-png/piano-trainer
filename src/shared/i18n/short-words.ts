import { shortWordsJoined } from '@piano/ui/lib'

const joined = (value: unknown): unknown =>
  typeof value === 'string'
    ? shortWordsJoined(value)
    : typeof value === 'object' && value !== null
      ? withShortWordsJoined(value)
      : value

export const withShortWordsJoined = (words: object): object =>
  Object.fromEntries(Object.entries(words).map(([key, value]) => [key, joined(value)]))
