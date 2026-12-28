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

type KeyTone = ChordRole | 'rh' | 'lh' | 'staff' | 'tonic' | 'scale' | 'played'

export interface KeyMark {
  readonly tone: KeyTone
  readonly label?: string | SpelledNote | KeyFinger
  readonly note?: SpelledNote
  readonly finger?: KeyFinger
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
  readonly letters?: ReadonlyMap<Midi, string> | undefined
  readonly fingers?: boolean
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

export const isRinged = ({ state }: KeyLook): boolean => state === 'missing' || state === 'pedal'

export function keyFill(key: Midi, states: KeyStates, mark = states.marks?.get(key)): KeyFill {
  if (states.wrong?.has(key)) return 'wrong'
  if (mark && !mark.state) return mark.tone
  if (states.selected?.has(key)) return 'selected'
  return isBlackKey(key) ? 'black' : 'white'
}

export function keyName(
  key: Midi,
  namedKeys: NamedKeys,
  shift: number,
  spell: NoteSpeller,
): string | undefined {
  if (namedKeys === 'none') return undefined
  const pc = pitchClass(key)
  if (pc === 0) {
    const c: SpelledNote = { letter: 'C', accidental: 0 }
    return `${spell(c)}${writtenOctave(key, c) + shift}`
  }
  return namedKeys === 'all' ? spell(plainSpelling(pc, true)) : undefined
}

const WRONG_MARK = VERDICT_SHAPE.wrong

const isFinger = (label: KeyMark['label']): label is KeyFinger =>
  typeof label === 'object' && 'number' in label

function fingerOf(mark: KeyMark | undefined, shown: boolean): KeyFinger | undefined {
  if (!mark || mark.state) return undefined
  return isFinger(mark.label) ? mark.label : shown ? mark.finger : undefined
}

function labelOf(
  key: Midi,
  mark: KeyMark | undefined,
  wrong: boolean,
  text: KeyText,
): KeyLabel | undefined {
  const spell = text.spell ?? printedNote
  const said = mark?.label
  if (mark?.note && isFinger(said)) return { kind: 'mark', text: spell(mark.note) }
  if (said && !isFinger(said)) {
    return {
      kind: 'mark',
      text: typeof said === 'string' ? said : spell(said),
      ...(mark?.note ? { note: spell(mark.note) } : {}),
    }
  }
  if (wrong) return { kind: 'mark', text: WRONG_MARK }
  const name = keyName(key, text.namedKeys, text.shift ?? 0, spell)
  return name === undefined ? undefined : { kind: 'name', text: name }
}

export const toneMark = (
  tone: Pick<Tone, 'role' | 'degree' | 'note'>,
  face: KeyTone = tone.role,
): KeyMark => ({ tone: face, label: tone.degree, note: tone.note })

export const scaleFace = (role: ChordRole): KeyTone => (role === 'root' ? 'tonic' : 'scale')

export const nameMark = (tone: Pick<Tone, 'role' | 'note'>): KeyMark => ({
  tone: tone.role,
  label: tone.note,
})

export function keyLook(key: Midi, states: KeyStates, text: KeyText): KeyLook {
  const mark = states.marks?.get(key)
  const letter = text.letters?.get(key)
  const finger = letter === undefined ? fingerOf(mark, text.fingers ?? false) : undefined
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
  Record<'wrong' | 'missing' | 'pedal' | 'played', string>
> {
  readonly roles: Readonly<Record<ChordRole, string>>
  readonly finger: (finger: KeyFinger) => string
  readonly list: (items: readonly string[]) => string
}

const isChordRole = (fill: KeyFill): fill is ChordRole => CHORD_ROLES.some((role) => role === fill)

export function keyDescription(look: KeyLook, words: KeyStateWords): string {
  const { label } = look
  const role = isChordRole(look.fill) ? [words.roles[look.fill]] : []
  const printed = label?.kind === 'mark' && label.text !== WRONG_MARK ? [label.text] : []
  const states = [
    ...(look.finger ? [words.finger(look.finger)] : []),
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
