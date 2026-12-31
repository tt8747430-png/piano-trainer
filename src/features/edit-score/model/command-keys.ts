import type { KeyCombo } from '@/entities/settings'
import { OCTAVE_DOWN, OCTAVE_UP, TYPING_START, typedKey } from '@/shared/lib'
import { matches, modifierCaps, type KeyPress } from '@piano/ui/lib'
import {
  COMMAND_LIST,
  commandOf,
  DEFAULT_SCOPE,
  isCommandId,
  scopeOf,
  type Command,
  type CommandId,
  type EditorKeys,
} from './commands'

export const playsThePiano = (combo: KeyCombo): boolean =>
  !combo.shift &&
  !combo.mod &&
  !combo.alt &&
  (/^Key[A-Z]$/.test(combo.code) ||
    combo.code === OCTAVE_DOWN ||
    combo.code === OCTAVE_UP ||
    typedKey(combo.code, TYPING_START) !== null)

function lettersCombo(command: Command, letters: EditorKeys['letters']): KeyCombo | null {
  const { keys } = command
  if (keys === undefined) return null
  if (letters === 'dorico') return keys
  if (keys.piano !== undefined) return keys.piano
  return playsThePiano(keys) ? null : keys
}

export function defaultCombo(command: Command, { mac, letters }: EditorKeys): KeyCombo | null {
  const offMac = command.keys?.offMac
  return !mac && offMac ? offMac : lettersCombo(command, letters)
}

export const sameKeys = (a: KeyCombo, b: KeyCombo): boolean =>
  a.code === b.code && a.mod === b.mod && a.alt === b.alt && a.shift === b.shift

const isTaken = (combo: KeyCombo, { chosen = {} }: EditorKeys): boolean =>
  Object.entries(chosen).some(([id, each]) => each && isCommandId(id) && sameKeys(each, combo))

export function comboOf(command: Command, keys: EditorKeys): KeyCombo | null {
  const own = keys.chosen?.[command.id]
  if (own !== undefined) return own
  const usual = defaultCombo(command, keys)
  return usual && isTaken(usual, keys) ? null : usual
}

export const otherCombosOf = (command: Command, keys: EditorKeys): readonly KeyCombo[] =>
  keys.chosen?.[command.id] === null
    ? []
    : (command.also ?? []).filter((combo) => !isTaken(combo, keys))

export const combosOf = (command: Command, keys: EditorKeys): readonly KeyCombo[] => {
  const main = comboOf(command, keys)
  return [...(main ? [main] : []), ...otherCombosOf(command, keys)]
}

export const hasOwnKeys = (id: CommandId, keys: EditorKeys): boolean =>
  keys.chosen?.[id] !== undefined ||
  comboOf(commandOf(id), keys) !== defaultCombo(commandOf(id), keys)

export function capsOf(combo: KeyCombo, mac: boolean): readonly string[] {
  const caps = modifierCaps(mac)
  return [
    ...(combo.mod ? [caps.mod] : []),
    ...(combo.alt ? [caps.alt] : []),
    ...(combo.shift ? [caps.shift] : []),
    combo.cap,
  ]
}

export function commandCaps(id: CommandId, keys: EditorKeys): readonly string[] {
  const command = commandOf(id)
  if (command.keysOf !== undefined)
    return command.keysOf.filter(isCommandId).flatMap((each, i) => {
      const caps = commandCaps(each, keys)
      return i === 0 || caps.length === 0 ? caps : ['·', ...caps]
    })
  const combo = comboOf(command, keys)
  return combo === null ? [] : capsOf(combo, keys.mac)
}

const SCREEN = COMMAND_LIST.filter((command) => scopeOf(command) === DEFAULT_SCOPE)

export function commandAt(press: KeyPress, keys: EditorKeys): CommandId | null {
  const found = SCREEN.find((command) =>
    combosOf(command, keys).some((combo) => matches(press, combo, keys.mac)),
  )
  return found?.id ?? null
}
