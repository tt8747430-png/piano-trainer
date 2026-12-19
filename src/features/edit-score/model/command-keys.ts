import { OCTAVE_DOWN, OCTAVE_UP, TYPING_START, typedKey } from '@/shared/lib'
import { matches, modifierCaps, type KeyPress } from '@/shared/lib/shortcuts'
import {
  COMMAND_LIST,
  commandOf,
  DEFAULT_SCOPE,
  isCommandId,
  scopeOf,
  type Command,
  type CommandId,
  type EditorKeys,
  type KeyCombo,
} from './commands'

const playsThePiano = (combo: KeyCombo): boolean =>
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

export function comboOf(command: Command, { mac, letters }: EditorKeys): KeyCombo | null {
  const offMac = command.keys?.offMac
  return !mac && offMac ? offMac : lettersCombo(command, letters)
}

export const combosOf = (command: Command, keys: EditorKeys): readonly KeyCombo[] => {
  const main = comboOf(command, keys)
  return [...(main ? [main] : []), ...(command.also ?? [])]
}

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
