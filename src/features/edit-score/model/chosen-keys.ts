import type { ChosenKeys, KeyCombo } from '@/entities/settings'
import { combosOf, defaultCombo, sameKeys } from './command-keys'
import { COMMAND_LIST, commandOf, type CommandId, type EditorKeys } from './commands'

export function holderOf(combo: KeyCombo, except: CommandId, keys: EditorKeys): CommandId | null {
  const holder = COMMAND_LIST.find(
    (command) =>
      command.id !== except && combosOf(command, keys).some((each) => sameKeys(each, combo)),
  )
  return holder?.id ?? null
}

export function withKeys(keys: EditorKeys, id: CommandId, combo: KeyCombo | null): ChosenKeys {
  const command = commandOf(id)
  const others = Object.entries(keys.chosen ?? {})
    .filter(([other]) => other !== id)
    .map(([other, each]) => [other, each && combo && sameKeys(each, combo) ? null : each] as const)
  const usual = defaultCombo(command, keys)
  const isUsual =
    combo === null ? usual === null && !command.also : usual !== null && sameKeys(usual, combo)
  return Object.fromEntries(isUsual ? others : [...others, [id, combo]])
}
