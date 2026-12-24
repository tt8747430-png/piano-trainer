const RUSSIAN_CAPITAL = /^[А-ЯЁ]/

export const midSentence = (words: string): string =>
  words.replace(RUSSIAN_CAPITAL, (capital) => capital.toLocaleLowerCase('ru'))
