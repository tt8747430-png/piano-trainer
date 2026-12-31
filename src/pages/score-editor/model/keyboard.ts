import {
  commandAt,
  commandOf,
  type CaretMove,
  type CommandId,
  type EditorAction,
  type EditorKeys,
  type PageAct,
} from '@/features/edit-score'
import type { Layer } from '@/entities/piece'
import { LETTERS, type Letter } from '@piano/music'
import { modHeld, type KeyPress } from '@piano/ui/lib'

export type KeyHit =
  { readonly command: CommandId } | { readonly edit: EditorAction } | { readonly page: PageAct }

export interface EditorAt {
  readonly layer: Layer
  readonly caretShown: boolean
  readonly selecting?: boolean
}

function letterPitch(
  press: KeyPress,
  { caretShown }: EditorAt,
  { letters, mac }: EditorKeys,
): KeyHit | null {
  if (letters !== 'dorico') return null
  const letter = LETTERS.find((each: Letter) => press.code === `Key${each}`)
  if (letter === undefined) return null
  const { shiftKey: shift, altKey: alt, metaKey: meta, ctrlKey: ctrl } = press
  if (!shift && !alt && !meta && !ctrl)
    return !caretShown && letter === 'F'
      ? { edit: { type: 'flip' } }
      : { edit: { type: 'pitch', letter, toward: 'near' } }
  if (shift && alt && !meta && !ctrl) return { edit: { type: 'pitch', letter, toward: 'above' } }
  const below = mac ? ctrl && !meta && !alt && !shift : ctrl && alt && !meta && !shift
  return below ? { edit: { type: 'pitch', letter, toward: 'below' } } : null
}

export function keyHitOf(press: KeyPress, at: EditorAt, keys: EditorKeys): KeyHit | null {
  const { layer } = at
  const chords = layer === 'chords'
  const pitch = letterPitch(press, at, keys)
  if (pitch) return chords && 'edit' in pitch && pitch.edit.type === 'pitch' ? null : pitch
  const mod = modHeld(press, keys.mac)
  const vertical = press.key === 'ArrowUp' ? 1 : press.key === 'ArrowDown' ? -1 : 0
  const found = commandAt(press, keys)
  if (vertical !== 0 && press.shiftKey && !press.altKey && at.selecting && !(mod && found))
    return { edit: { type: 'reachStaff', direction: vertical, far: mod } }
  if (found) return chords && commandOf(found).staffOnlyKeys ? null : { command: found }
  const interval = /^Digit([2-8])$/.exec(press.code)?.[1]
  if (press.altKey && !mod && interval && !chords)
    return {
      edit: {
        type: 'interval',
        intervals: [{ steps: (Number(interval) - 1) * (press.shiftKey ? -1 : 1) }],
      },
    }
  const move = (by: CaretMove, direction: -1 | 1): KeyHit => ({
    edit: { type: 'move', by, direction, extend: press.shiftKey },
  })
  switch (press.key) {
    case 'ArrowLeft':
    case 'ArrowRight': {
      const direction = press.key === 'ArrowLeft' ? -1 : 1
      if (press.altKey) {
        if (chords) return null
        if (mod)
          return press.shiftKey
            ? { edit: { type: 'lengthen', steps: direction, byValue: true } }
            : { edit: { type: 'swap', direction } }
        return press.shiftKey
          ? { edit: { type: 'lengthen', steps: direction } }
          : { edit: { type: 'markStep', direction } }
      }
      return move(mod ? 'bar' : 'step', direction)
    }
    case 'Home':
      return move('end', -1)
    case 'End':
      return move('end', 1)
    case 'ArrowUp':
    case 'ArrowDown': {
      const direction = press.key === 'ArrowUp' ? 1 : -1
      if (mod && press.altKey && press.shiftKey) return { edit: { type: 'voiceStep', direction } }
      if (press.altKey) {
        if (chords) return null
        if (mod) return { edit: { type: 'shift', semitones: direction * 12 } }
        return press.shiftKey
          ? { edit: { type: 'shift', semitones: direction } }
          : { edit: { type: 'step', steps: direction } }
      }
      if (mod) return press.shiftKey ? null : { edit: { type: 'staff', direction } }
      if (press.shiftKey) return null
      return { edit: { type: 'chordNote', direction, onward: true } }
    }
    case 'Backspace':
      return mod ? null : { edit: { type: 'delete', back: true } }
    case 'Delete':
      return mod ? null : { edit: { type: 'delete' } }
    case 'Escape':
      return mod ? null : { page: { type: 'escape' } }
  }
  return null
}
