import { parseKey, type Key } from './key'
import { parseNoteName } from './note'
import { isTempoUnit, METERS, type Meter, type TempoUnit } from './time'
import { TEMPO_TERMS, type TempoWord } from './tempo-words'

const UNITS: Readonly<Record<string, string>> = {
  h: '2',
  q: '4',
  e: '8',
  s: '16',
  '𝅗𝅥': '2',
  '♩': '4',
  '♪': '8',
  '𝅘𝅥𝅯': '16',
}

export interface TypedTempo {
  readonly mark: number | null
  readonly unit: TempoUnit | null
  readonly text: string | null
}

const TEMPO =
  /^(?<words>[^\d=]*?)\s*(?:(?<unit>𝅗𝅥|𝅘𝅥𝅯|[hqes♩♪])(?<dot>\.)?\s*=\s*)?(?<mark>\d{1,3})?$/iu

export function parseTypedTempo(typed: string): TypedTempo | null {
  const found = TEMPO.exec(typed.trim())
  if (!found?.groups) return null
  const { words = '', unit, dot, mark } = found.groups
  const text = words.trim()
  const term = TEMPO_TERMS.find((each) => each.word === (text.toLowerCase() as TempoWord))
  const code = unit ? `${UNITS[unit.toLowerCase()] ?? UNITS[unit] ?? ''}${dot ?? ''}` : ''
  const parsedUnit = isTempoUnit(code) ? code : null
  if (unit && parsedUnit === null) return null
  const bpm = mark
    ? Number(mark)
    : term
      ? Math.round((term.from + (term.to ?? term.from)) / 2)
      : null
  if (bpm === null && text === '') return null
  return {
    mark: bpm,
    unit: parsedUnit,
    text: text === '' ? null : text.charAt(0).toUpperCase() + text.slice(1),
  }
}

const GLYPHS: Readonly<Record<string, string>> = { '2': '𝅗𝅥', '4': '♩', '8': '♪', '16': '𝅘𝅥𝅯' }

export function typedTempoSaid(mark: number, unit: TempoUnit, text?: string | null): string {
  const dotted = unit.endsWith('.')
  const glyph = GLYPHS[dotted ? unit.slice(0, -1) : unit] ?? '♩'
  const words = text?.trim() ? `${text.trim()} ` : ''
  return `${words}${glyph}${dotted ? '.' : ''} = ${mark}`
}

export interface TypedTime {
  readonly meter: Meter
  readonly symbol: boolean
}

export function parseTypedTime(typed: string): TypedTime | null {
  const text = typed.trim().replace(/\s+/g, '')
  if (/^(c|𝄴)$/i.test(text)) return { meter: '4/4', symbol: true }
  if (/^(c\||¢|𝄵)$/i.test(text)) return { meter: '2/2', symbol: true }
  const meter = METERS.find((each) => each === text)
  return meter ? { meter, symbol: false } : null
}

export function parseTypedKey(typed: string): Key | null {
  const text = typed.trim().replace(/\s+/g, ' ')
  const minorWord = /\s*(m|min|minor)$/i.exec(text)
  const name = minorWord ? text.slice(0, minorWord.index) : text
  const spelled =
    name.charAt(0).toUpperCase() +
    name
      .slice(1)
      .replace(/^ ?(flat|sharp)$/i, (word) => (word.trim().toLowerCase() === 'flat' ? '♭' : '♯'))
  const tonic = parseNoteName(spelled)
  if (!tonic) return parseKey(text)
  const minor = minorWord !== null || /^[a-g]/.test(name)
  return { tonic, minor }
}
