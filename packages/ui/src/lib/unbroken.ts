import type { ReactNode } from 'react'

const CATALOGUE = /(?<=(?<!\p{L})(?:BWV|Anh\.|WoO|Op\.|No\.|соч\.|№)) (?=\d|Anh\.)/giu
const NUMERALS = /(?<=(?<!\p{L})[IViv]+[°ø+]?\d*)[-–](?=[♭♯]?[IViv]+(?!\p{L}))/gu
const SHORT_WORD =
  /(?<=(?<![\p{L}\p{N}.-])(?:[авикосуя]|[вдкнс]о|за|из|на|не|ни|об|от|по)) (?=[\p{L}\p{N}«])/giu
const ABBREVIATION = /(?<=(?<!\p{L})[а-яё]\.) (?=[а-яё]\.)/giu
const TIME =
  /(?<=\d) (?=(?:(?:second|minute|hour|day|week|month|year)s?|секунд[аыу]?|минут[аыу]?|час(?:а|ов)?|день|дня|дней|недел[юиья]|месяц(?:а|ев)?|года?|лет)(?!\p{L}))/giu
const COUNT_RU = /(?<=(?<![\p{L}\p{N}])\d+) (?=[а-яё]{3})/gu
const RHYTHM = /(?<=[♩♪♫♬]\.?) (?=[♩♪♫♬=])|(?<=[♩♪]\.?[ \u00a0]=) (?=\d)/gu
const NOTE_ROW = /(?<=(?<!\p{L})[A-H][♯♭]?) (?=[A-H][♯♭]?(?!\p{L}))/gu
const KEY_AFTER_IN = /(?<=(?<!\p{L})in) (?=[A-G][♯♭]?(?!\p{L}))/gu
const KEY_NAME_EN = /(?<=(?<!\p{L})[A-G](?:[♯♭]|-(?:sharp|flat))?) (?=(?:major|minor)(?!\p{L}))/gu
const KEY_NAME_RU =
  /(?<=(?<!\p{L})(?:до|ре|ми|фа|соль|ля|си)(?:-(?:диез|бемоль))?) (?=(?:мажор|минор)(?!\p{L}))/giu
const JOINED = '\u2060$&\u2060'

const detailJoined = (text: string): string =>
  text
    .replace(/(?<=(?:^|[·,(] ?)\d+) (?=\p{L})/gu, '\u00a0')
    .replace(/ (?=· )/g, '\u00a0')
    .replace(/(?<=· \p{L}{1,2}) (?=\p{L})/gu, '\u00a0')

export const shortWordsJoined = (text: string): string =>
  text.replace(SHORT_WORD, '\u00a0').replace(ABBREVIATION, '\u00a0')

export const unbroken = (text: string): string =>
  shortWordsJoined(detailJoined(text))
    .replace(/ (?=[–—] )/g, '\u00a0')
    .replace(TIME, '\u00a0')
    .replace(COUNT_RU, '\u00a0')
    .replace(RHYTHM, '\u00a0')
    .replace(NOTE_ROW, '\u00a0')
    .replace(KEY_AFTER_IN, '\u00a0')
    .replace(KEY_NAME_EN, '\u00a0')
    .replace(KEY_NAME_RU, '\u00a0')
    .replace(/(?<=\S)(?=@\S)/g, '\u200b')
    .replace(/(?<=(?<!\p{L})\p{Lu}\.) (?=\p{Lu})/gu, '\u00a0')
    .replace(/(?<=\d) (?=[♭♯𝄫]?\d)/gu, '\u00a0')
    .replace(CATALOGUE, '\u00a0')
    .replace(/(?<=\d)[-–](?=\d)/g, JOINED)
    .replace(/(?<=\d)-(?=\p{Ll}{1,2}(?!\p{L}))/gu, JOINED)
    .replace(NUMERALS, JOINED)
    .replace(/(?<=(?<!\p{L})уд)\/(?=мин(?!\p{L}))/gu, JOINED)
    .replace(
      /(?<=\p{L})-(?=(?:дубль-)?(?:диез|бемоль|бекар)|(?:double-)?(?:sharp|flat|natural)\b)/gu,
      JOINED,
    )

export const unbrokenWords = (words: ReactNode): ReactNode =>
  typeof words === 'string' ? unbroken(words) : words
