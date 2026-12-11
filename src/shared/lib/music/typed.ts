import { parseKey, type Key } from './key'
import { parseNoteName } from './note'
import { isTempoUnit, METERS, TEMPO_UNITS, unitNote, type Meter, type TempoUnit } from './time'
import { TEMPO_TERMS } from './tempo-words'

const TYPED_UNITS: ReadonlyMap<string, TempoUnit> = new Map<string, TempoUnit>([
  ['h', '2'],
  ['q', '4'],
  ['e', '8'],
  ['s', '16'],
  ['♩', '4'],
  ['♪', '8'],
  ...TEMPO_UNITS.filter((unit) => !unit.endsWith('.')).map(
    (unit) => [unitNote(unit).normalize('NFD'), unit] as const,
  ),
])

export interface TypedTempo {
  readonly mark: number | null
  readonly unit: TempoUnit | null
  readonly text: string | null
}

const TEMPO =
  /^(?<words>[^\d=]*?)\s*(?:(?<unit>\u{1D157}\u{1D165}|\u{1D158}\u{1D165}[\u{1D16E}\u{1D16F}]?|[hqes♩♪])(?<dot>\.|\u{1D16D})?\s*=\s*)?(?<mark>\d{1,3})?$/iu

export function parseTypedTempo(typed: string): TypedTempo | null {
  const found = TEMPO.exec(typed.trim().normalize('NFD'))
  if (!found?.groups) return null
  const { words = '', unit, dot, mark } = found.groups
  const text = words.trim().normalize('NFC')
  const term = TEMPO_TERMS.find((each) => each.word === text.toLowerCase())
  const plain = unit === undefined ? undefined : TYPED_UNITS.get(unit.toLowerCase())
  const code = plain === undefined ? '' : `${plain}${dot ? '.' : ''}`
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

export function typedTempoSaid(mark: number, unit: TempoUnit, text?: string | null): string {
  const words = text?.trim() ? `${text.trim()} ` : ''
  return `${words}${unitNote(unit)} = ${mark}`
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
  const minorWord = /\s*(m|[Mm]in|[Mm]inor)$/.exec(text)
  const majorWord = minorWord ? null : /\s*(M|[Mm]aj|[Mm]ajor)$/.exec(text)
  const modeWord = minorWord ?? majorWord
  const name = modeWord ? text.slice(0, modeWord.index) : text
  const spelled =
    name.charAt(0).toUpperCase() +
    name
      .slice(1)
      .replace(/^ ?(flat|sharp)$/i, (word) => (word.trim().toLowerCase() === 'flat' ? '♭' : '♯'))
  const tonic = parseNoteName(spelled)
  if (!tonic) return parseKey(text)
  const minor = minorWord !== null || (majorWord === null && /^[a-g]/.test(name))
  return { tonic, minor }
}
