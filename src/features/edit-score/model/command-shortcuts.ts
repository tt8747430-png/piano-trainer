import type { TFunction } from 'i18next'
import type { KeyCombo } from '@/entities/settings'
import {
  capsOf,
  comboOf,
  combosOf,
  commandCaps,
  hasOwnKeys,
  otherCombosOf,
  sameKeys,
} from './command-keys'
import {
  COMMAND_LIST,
  commandOf,
  DEFAULT_SCOPE,
  scopeOf,
  type Command,
  type CommandId,
  type EditorKeys,
  type EditorText,
} from './commands'
import { HELP_ROWS, type HelpCaps, type HelpRow } from './command-help'
import { modifierCaps, type Combo, type Shortcut } from '@piano/ui/lib'

type EditorT = TFunction<['editor', 'music']>

const LIST_KEYS: KeyCombo = { code: 'Slash', cap: '?', shift: true }
const AS_LIST_KEYS: Combo = { key: '?' }

const pressOf = ({ code, mod, alt, shift }: KeyCombo): Combo => ({
  code,
  ...(mod ? { mod } : {}),
  ...(alt ? { alt } : {}),
  ...(shift ? { shift } : {}),
})

export const sayText = (
  t: EditorT,
  text: EditorText,
  values: Readonly<Record<string, string | number>> = {},
): string => t(text, { ...values, defaultValue: text })

export const commandLabel = (t: EditorT, command: Command): string =>
  sayText(t, command.label, command.values)

export const commandDescription = (t: EditorT, command: Command): string | undefined =>
  command.description === undefined ? undefined : sayText(t, command.description)

const helpLabel = (t: EditorT, command: Command): string =>
  commandDescription(t, command) ?? commandLabel(t, command)

const joined = (ids: readonly CommandId[], keys: EditorKeys): readonly string[] =>
  ids.flatMap((id, i) => {
    const each = commandCaps(id, keys)
    return i === 0 || each.length === 0 ? each : ['·', ...each]
  })

export interface CommandRuns {
  readonly run: (id: CommandId) => void
  readonly ready: (id: CommandId) => boolean
}

const ofLetters = ({ letters }: HelpRow, keys: EditorKeys): boolean =>
  letters === undefined || letters === keys.letters

const commandsIn = (row: HelpRow): readonly CommandId[] => {
  if ('command' in row) return [row.command, ...(row.also ?? [])]
  return 'commands' in row ? (row.commands ?? []) : []
}

const standsForChosen = (row: HelpRow, keys: EditorKeys): boolean =>
  !('command' in row) && commandsIn(row).some((id) => hasOwnKeys(id, keys))

function rowsFor(keys: EditorKeys): readonly HelpRow[] {
  const listed = HELP_ROWS.filter((row) => ofLetters(row, keys)).flatMap((row): HelpRow[] =>
    standsForChosen(row, keys) ? commandsIn(row).map((command) => ({ command })) : [row],
  )
  const named = new Set(listed.flatMap(commandsIn))
  const onlyForOtherLetters = new Set(
    HELP_ROWS.filter((row) => !ofLetters(row, keys)).flatMap(commandsIn),
  )
  const added = COMMAND_LIST.filter(
    (command) =>
      keys.chosen?.[command.id] &&
      !named.has(command.id) &&
      (scopeOf(command) === DEFAULT_SCOPE || onlyForOtherLetters.has(command.id)),
  )
  return [...listed, ...added.map(({ id }) => ({ command: id }))]
}

function rowOf(row: HelpRow, t: EditorT, keys: EditorKeys, runs: CommandRuns): Shortcut[] {
  const { mod, alt, shift } = modifierCaps(keys.mac)
  const caps: HelpCaps = { mod, alt, shift, mac: keys.mac, say: (text) => sayText(t, text) }
  if ('caps' in row) {
    const { runs: id } = row
    return [
      {
        label: sayText(t, row.label),
        shown: row.caps(caps),
        ...(id === undefined ? {} : { run: () => runs.run(id) }),
      },
    ]
  }
  if ('otherKeysOf' in row) {
    const others = otherCombosOf(commandOf(row.otherKeysOf), keys)
    return others.map((combo) => ({
      label: sayText(t, row.label),
      shown: capsOf(combo, keys.mac),
    }))
  }
  if ('commands' in row)
    return [{ label: sayText(t, row.label), shown: joined(row.commands, keys) }]
  const command = commandOf(row.command)
  if (!runs.ready(row.command)) return []
  const shown = joined([row.command, ...(row.also ?? [])], keys)
  if (row.bound && shown.length === 0) return []
  const label = helpLabel(t, command)
  const run = () => runs.run(row.command)
  const combo = comboOf(command, keys)
  if (combo !== null && sameKeys(combo, LIST_KEYS) && scopeOf(command) === DEFAULT_SCOPE)
    return [{ label, combo: AS_LIST_KEYS, run }]
  if (command.scope !== undefined && combo !== null)
    return [
      { label, combo: pressOf(combo), ...(command.keys?.repeat ? { repeat: true } : {}), run },
    ]
  return [
    {
      label,
      shown: [...(row.lead?.(caps, keys.letters) ?? []), ...shown],
      ...(row.run === false ? {} : { run }),
    },
  ]
}

export const helpShortcuts = (t: EditorT, keys: EditorKeys, runs: CommandRuns): Shortcut[] =>
  rowsFor(keys).flatMap((row) => rowOf(row, t, keys, runs))

export function boundShortcuts(
  t: EditorT,
  id: CommandId,
  keys: EditorKeys,
  run: () => void,
): Shortcut[] {
  const command = commandOf(id)
  const label = commandLabel(t, command)
  return combosOf(command, keys).map((combo, i) => ({
    label,
    combo: pressOf(combo),
    run,
    ...(i > 0 ? { hidden: true } : {}),
  }))
}
