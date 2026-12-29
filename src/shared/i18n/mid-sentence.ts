const RUSSIAN_CAPITAL = /^[А-ЯЁ]/
const EVERY_RUSSIAN_CAPITAL = /(?<!\S)[А-ЯЁ]/g
const NOTE_LIST = /^[А-ЯЁ]\S*(\s(и\s)?[А-ЯЁ]\S*)+$/

export const midSentence = (words: string): string =>
  words.replace(NOTE_LIST.test(words) ? EVERY_RUSSIAN_CAPITAL : RUSSIAN_CAPITAL, (capital) =>
    capital.toLocaleLowerCase('ru'),
  )
