import type { NamedKeys } from '../../lib/keyboard-choices'
import { VERDICT_SHAPE } from '../verdict-shape'
import {
  isBlackKey,
  printedNote,
  pitchClass,
  plainSpelling,
  writtenOctave,
  type NoteSpeller,
  type SpelledNote,
  CHORD_ROLES,
  type ChordRole,
  type KeyFinger,
  type Midi,
  type Tone,
} from '@piano/music'

type KeyTone = ChordRole | 'rh' | 'lh' | 'staff' | 'tonic' | 'lower' | 'scale' | 'played' | 'right'

interface MarkFinger extends KeyFinger {
  readonly printed?: boolean
}

export interface KeyMark {
  readonly tone: KeyTone
  readonly text?: string
  readonly note?: SpelledNote
  readonly finger?: MarkFinger
  readonly state?: 'before' | 'missing' | 'pedal'
}

export type KeyMarks = ReadonlyMap<Midi, KeyMark>

export interface KeyStates {
  readonly marks?: KeyMarks | undefined
  readonly selected?: ReadonlySet<Midi> | undefined
  readonly wrong?: ReadonlySet<Midi> | undefined
  readonly down?: ReadonlySet<Midi> | undefined
}

export interface KeyText {
  readonly namedKeys: NamedKeys
  readonly shift?: number
  readonly spell?: NoteSpeller
  readonly flats?: boolean
  readonly letters?: ReadonlyMap<Midi, string> | undefined
  readonly hands?: boolean
}

export type KeyFill = 'white' | 'black' | 'selected' | 'wrong' | KeyTone

interface KeyLabel {
  readonly kind: 'mark' | 'name'
  readonly text: string
  readonly note?: string
}

export interface KeyLook {
  readonly fill: KeyFill
  readonly down: boolean
  readonly state?: KeyMark['state']
  readonly label?: KeyLabel
  readonly finger?: KeyFinger
  readonly letter?: string
}

export const isRinged = ({ state }: Pick<KeyLook, 'state'>): boolean =>
  state === 'missing' || state === 'pedal'

export function keyFill(key: Midi, states: KeyStates, mark = states.marks?.get(key)): KeyFill {
  if (states.wrong?.has(key)) return 'wrong'
  if (mark && !mark.state) return mark.tone
  if (states.selected?.has(key)) return 'selected'
  return isBlackKey(key) ? 'black' : 'white'
}

export function leansFlat(marks: KeyMarks | undefined): boolean {
  let lean = 0
  for (const { note } of marks?.values() ?? []) lean += Math.sign(note?.accidental ?? 0)
  return lean < 0
}

export function keyName(
  key: Midi,
  namedKeys: NamedKeys,
  shift: number,
  spell: NoteSpeller,
  flats: boolean,
): string | undefined {
  if (namedKeys === 'none') return undefined
  const pc = pitchClass(key)
  if (pc === 0) {
    const c: SpelledNote = { letter: 'C', accidental: 0 }
    return `${spell(c)}${writtenOctave(key, c) + shift}`
  }
  return namedKeys === 'all' ? spell(plainSpelling(pc, !flats)) : undefined
}

const WRONG_MARK = VERDICT_SHAPE.wrong
export const RIGHT_MARK = VERDICT_SHAPE.right

const fingerOf = (mark: KeyMark | undefined, hands: boolean): KeyFinger | undefined =>
  !mark?.state && (hands || mark?.finger?.printed) ? mark?.finger : undefined

function labelOf(
  key: Midi,
  mark: KeyMark | undefined,
  wrong: boolean,
  text: KeyText,
): KeyLabel | undefined {
  const spell = text.spell ?? printedNote
  const note = mark?.note && spell(mark.note)
  if (mark?.text) return { kind: 'mark', text: mark.text, ...(note ? { note } : {}) }
  if (note) return { kind: 'mark', text: note }
  if (wrong) return { kind: 'mark', text: WRONG_MARK }
  const name = keyName(key, text.namedKeys, text.shift ?? 0, spell, text.flats ?? false)
  return name === undefined ? undefined : { kind: 'name', text: name }
}

export const toneMark = (
  tone: Pick<Tone, 'role' | 'degree' | 'note'>,
  face: KeyTone = tone.role,
): KeyMark => ({ tone: face, text: tone.degree, note: tone.note })

export const scaleFace = (role: ChordRole): KeyTone => (role === 'root' ? 'tonic' : 'scale')

export const nameMark = (tone: Pick<Tone, 'role' | 'note'>): KeyMark => ({
  tone: tone.role,
  note: tone.note,
})

export function keyLook(key: Midi, states: KeyStates, text: KeyText): KeyLook {
  const mark = states.marks?.get(key)
  const letter = text.letters?.get(key)
  const finger = letter === undefined ? fingerOf(mark, text.hands ?? false) : undefined
  const label = labelOf(key, mark, states.wrong?.has(key) ?? false, text)
  const alone = letter !== undefined || finger !== undefined
  return {
    fill: keyFill(key, states, mark),
    down: states.down?.has(key) ?? false,
    ...(mark?.state ? { state: mark.state } : {}),
    ...(label ? { label: alone ? { kind: label.kind, text: label.text } : label } : {}),
    ...(finger ? { finger } : {}),
    ...(letter ? { letter } : {}),
  }
}

export interface KeyStateWords extends Readonly<
  Record<'right' | 'wrong' | 'missing' | 'pedal' | 'played' | 'tonic' | 'lower', string>
> {
  readonly roles: Readonly<Record<ChordRole, string>>
  readonly finger: (finger: KeyFinger) => string
  readonly list: (items: readonly string[]) => string
}

const isChordRole = (fill: KeyFill): fill is ChordRole => CHORD_ROLES.some((role) => role === fill)

export function keyDescription(look: KeyLook, words: KeyStateWords): string {
  const { label } = look
  const role = isChordRole(look.fill)
    ? [words.roles[look.fill]]
    : look.fill === 'tonic' || look.fill === 'lower'
      ? [words[look.fill]]
      : []
  const printed = label?.kind === 'mark' && label.text !== WRONG_MARK ? [label.text] : []
  const states = [
    ...(look.finger ? [words.finger(look.finger)] : []),
    ...(look.fill === 'right' ? [words.right] : []),
    ...(look.fill === 'wrong' ? [words.wrong] : []),
    ...(look.fill === 'played' ? [words.played] : []),
    ...(look.state === 'missing' ? [words.missing] : []),
    ...(look.state === 'pedal' ? [words.pedal] : []),
  ]
  return words.list([...role, ...printed, ...states])
}

export const sameLook = (a: KeyLook, b: KeyLook): boolean =>
  a.fill === b.fill &&
  a.down === b.down &&
  a.state === b.state &&
  a.label?.kind === b.label?.kind &&
  a.label?.text === b.label?.text &&
  a.label?.note === b.label?.note &&
  a.finger?.hand === b.finger?.hand &&
  a.finger?.number === b.finger?.number &&
  a.letter === b.letter
