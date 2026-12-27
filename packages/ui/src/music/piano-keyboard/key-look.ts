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
  type Midi,
  type Tone,
} from '@piano/music'

type KeyTone = ChordRole | 'rh' | 'lh' | 'staff' | 'tonic' | 'scale'
export interface KeyMark {
  readonly tone: KeyTone
  readonly label?: string | SpelledNote
  readonly caption?: string
  readonly note?: SpelledNote
  readonly ghost?: true
  readonly missing?: true
}

export interface KeyStates {
  readonly marks?: ReadonlyMap<Midi, KeyMark>
  readonly lit?: ReadonlySet<Midi>
  readonly selected?: ReadonlySet<Midi>
  readonly outlined?: ReadonlySet<Midi>
  readonly wrong?: ReadonlySet<Midi>
  readonly down?: ReadonlySet<Midi>
}

export interface KeyText {
  readonly namedKeys: NamedKeys
  readonly shift?: number
  readonly spell?: NoteSpeller
  readonly letters?: ReadonlyMap<Midi, string> | undefined
  readonly markNotes: boolean
}

export type KeyFill = 'white' | 'black' | 'lit' | 'selected' | 'wrong' | KeyTone

interface KeyLabel {
  readonly kind: 'mark' | 'name'
  readonly text: string
  readonly caption?: string
  readonly note?: string
  readonly ghost?: true
}

export interface KeyLook {
  readonly fill: KeyFill
  readonly down: boolean
  readonly outlined: boolean
  readonly missing: boolean
  readonly label?: KeyLabel
  readonly letter?: string
}

export function keyFill(key: Midi, states: KeyStates, mark = states.marks?.get(key)): KeyFill {
  if (states.wrong?.has(key)) return 'wrong'
  if (states.lit?.has(key)) return 'lit'
  if (mark && !mark.ghost && !mark.missing) return mark.tone
  if (states.selected?.has(key)) return 'selected'
  return isBlackKey(key) ? 'black' : 'white'
}

function nameOf(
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

function labelOf(
  key: Midi,
  mark: KeyMark | undefined,
  wrong: boolean,
  text: KeyText,
): KeyLabel | undefined {
  const spell = text.spell ?? printedNote
  if (mark?.label) {
    return {
      kind: 'mark',
      text: typeof mark.label === 'string' ? mark.label : spell(mark.label),
      ...(mark.caption ? { caption: mark.caption } : {}),
      ...(mark.note && text.markNotes ? { note: spell(mark.note) } : {}),
      ...(mark.ghost ? { ghost: true as const } : {}),
    }
  }
  if (wrong) return { kind: 'mark', text: WRONG_MARK }
  const name = nameOf(key, text.namedKeys, text.shift ?? 0, spell)
  return name === undefined ? undefined : { kind: 'name', text: name }
}

function atMostTwo(label: KeyLabel, lettered: boolean): KeyLabel {
  const room = lettered ? 1 : 2
  const { caption, note, ...rest } = label
  if (room === 1) return rest
  if (caption !== undefined) return { ...rest, caption }
  return note === undefined ? rest : { ...rest, note }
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
  const missing = mark?.missing ?? false
  const label = labelOf(key, mark, states.wrong?.has(key) ?? false, text)
  const letter = text.letters?.get(key)
  const shown = label ? atMostTwo(label, letter !== undefined) : undefined
  return {
    fill: keyFill(key, states, mark),
    down: states.down?.has(key) ?? false,
    outlined: missing || (states.outlined?.has(key) ?? false),
    missing,
    ...(shown ? { label: shown } : {}),
    ...(letter ? { letter } : {}),
  }
}

export interface KeyStateWords extends Readonly<Record<'wrong' | 'missing' | 'lit', string>> {
  readonly roles: Readonly<Record<ChordRole, string>>
  readonly list: (items: readonly string[]) => string
}

const isChordRole = (fill: KeyFill): fill is ChordRole => CHORD_ROLES.some((role) => role === fill)

export function keyDescription(look: KeyLook, words: KeyStateWords): string {
  const { label } = look
  const role = isChordRole(look.fill) ? [words.roles[look.fill]] : []
  const printed =
    label?.kind === 'mark' && label.text !== WRONG_MARK
      ? [...(label.caption ? [label.caption] : []), label.text]
      : []
  const states = [
    ...(look.fill === 'wrong' ? [words.wrong] : []),
    ...(look.fill === 'lit' ? [words.lit] : []),
    ...(look.missing ? [words.missing] : []),
  ]
  return words.list([...role, ...printed, ...states])
}

export const sameLook = (a: KeyLook, b: KeyLook): boolean =>
  a.fill === b.fill &&
  a.down === b.down &&
  a.outlined === b.outlined &&
  a.missing === b.missing &&
  a.label?.kind === b.label?.kind &&
  a.label?.text === b.label?.text &&
  a.label?.caption === b.label?.caption &&
  a.label?.note === b.label?.note &&
  a.label?.ghost === b.label?.ghost &&
  a.letter === b.letter
