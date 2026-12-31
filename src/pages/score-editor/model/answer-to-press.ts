import type { KeyCombo } from '@/entities/settings'
import {
  COMMAND_LIST,
  commandOf,
  defaultCombo,
  holderOf,
  playsThePiano,
  sameKeys,
  type CommandId,
  type EditorAction,
  type EditorKeys,
  type EditorText,
} from '@/features/edit-score'
import { capOf, isReserved, modHeld, type KeyPress } from '@piano/ui/lib'
import { keyHitOf } from './keyboard'

export type ComboAnswer =
  | { readonly kind: 'free'; readonly combo: KeyCombo }
  | { readonly kind: 'held'; readonly combo: KeyCombo; readonly by: CommandId }

export type Refusal =
  | { readonly kind: 'modifier' }
  | { readonly kind: 'reserved' | 'piano'; readonly combo: KeyCombo }
  | { readonly kind: 'fixed'; readonly combo: KeyCombo; readonly does: EditorText }
  | { readonly kind: 'elsewhere'; readonly combo: KeyCombo; readonly does: string }

const MODIFIERS = new Set(['Alt', 'AltGraph', 'CapsLock', 'Control', 'Fn', 'Meta', 'Shift'])
const LATIN_LETTER = /^\p{Script=Latin}$/u

const DEFAULT_COMBOS = COMMAND_LIST.flatMap(({ keys, also = [] }) => [
  ...(keys ? [keys] : []),
  ...also,
])

function printed({ code, key, altKey, shiftKey }: KeyPress): string {
  if (!altKey && (LATIN_LETTER.test(key) || (code.startsWith('Intl') && key.length === 1)))
    return key.toUpperCase()
  const usual = DEFAULT_COMBOS.find(
    (combo) => combo.code === code && (combo.shift ?? false) === shiftKey,
  )
  return usual?.cap ?? capOf(code)
}

const comboFrom = (press: KeyPress, mac: boolean): KeyCombo => ({
  code: press.code,
  cap: printed(press),
  ...(modHeld(press, mac) ? { mod: true } : {}),
  ...(press.altKey ? { alt: true } : {}),
  ...(press.shiftKey ? { shift: true } : {}),
})

const PITCHES = {
  near: 'shortcuts.pitch',
  above: 'shortcuts.pitchAbove',
  below: 'shortcuts.pitchBelow',
} as const
const MOVES = { step: 'shortcuts.step', bar: 'shortcuts.bar', end: 'shortcuts.ends' } as const
const EXTENDS = {
  step: 'shortcuts.extend',
  bar: 'shortcuts.extendBar',
  end: 'shortcuts.extendEnds',
} as const

function doneBy(action: EditorAction): EditorText | null {
  switch (action.type) {
    case 'pitch':
      return PITCHES[action.toward]
    case 'interval':
      return action.intervals.some(({ steps }) => steps < 0)
        ? 'shortcuts.intervalDown'
        : 'shortcuts.intervalUp'
    case 'move':
      return action.by === 'system' ? null : (action.extend ? EXTENDS : MOVES)[action.by]
    case 'reachStaff':
      return action.far ? 'shortcuts.extendStaves' : 'shortcuts.extendStaff'
    case 'lengthen':
      return action.byValue ? 'shortcuts.lengthByValue' : 'shortcuts.length'
    case 'chordNote':
    case 'markStep':
    case 'staff':
    case 'swap':
    case 'voiceStep':
      return `shortcuts.${action.type}`
    default:
      return null
  }
}

function fixedUse(press: KeyPress, combo: KeyCombo, keys: EditorKeys): EditorText | null {
  if (combo.code === 'Space' && !combo.mod && !combo.alt && !combo.shift) return 'shortcuts.play'
  const hit = keyHitOf(press, { layer: 'rh', caretShown: true, selecting: true }, keys)
  return hit && 'edit' in hit ? doneBy(hit.edit) : null
}

function refusalOf(press: KeyPress, combo: KeyCombo, keys: EditorKeys): Refusal | null {
  if (keys.mac ? press.ctrlKey : press.metaKey) return { kind: 'modifier' }
  if (isReserved(press, keys.mac)) return { kind: 'reserved', combo }
  const fixed = fixedUse(press, combo, keys)
  if (fixed) return { kind: 'fixed', combo, does: fixed }
  return keys.letters === 'piano' && playsThePiano(combo) ? { kind: 'piano', combo } : null
}

const opensTheList = (press: KeyPress) => press.code === 'Slash' && press.key === '?'

export function answerToCombo(combo: KeyCombo, id: CommandId, keys: EditorKeys): ComboAnswer {
  const by = holderOf(combo, id, keys)
  return by === null ? { kind: 'free', combo } : { kind: 'held', combo, by }
}

export function answerToPress(
  press: KeyPress,
  id: CommandId,
  keys: EditorKeys,
  usedElsewhere: (press: KeyPress) => string | null,
): ComboAnswer | Refusal | null {
  if (press.code === '' || MODIFIERS.has(press.key)) return null
  const combo = comboFrom(press, keys.mac)
  const answer = answerToCombo(combo, id, keys)
  const itsOwn = [keys.chosen?.[id], defaultCombo(commandOf(id), keys)]
  if (itsOwn.some((each) => each && sameKeys(each, combo))) return answer
  const refusal = refusalOf(press, combo, keys)
  if (refusal || answer.kind === 'held' || opensTheList(press)) return refusal ?? answer
  const does = usedElsewhere(press)
  return does === null ? answer : { kind: 'elsewhere', combo, does }
}
