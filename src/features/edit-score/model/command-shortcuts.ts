import type { TFunction } from 'i18next'
import { comboOf, combosOf, commandCaps } from './command-keys'
import {
  commandOf,
  type Command,
  type CommandId,
  type EditorKeys,
  type EditorText,
  type KeyCombo,
} from './commands'
import { HELP_ROWS, type HelpCaps, type HelpRow } from './command-help'
import { modifierCaps, type Combo, type Shortcut } from '@/shared/lib/shortcuts'

type EditorT = TFunction<['editor', 'music']>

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

function rowOf(row: HelpRow, t: EditorT, keys: EditorKeys, runs: CommandRuns): Shortcut[] {
  if (row.letters !== undefined && row.letters !== keys.letters) return []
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
  if ('commands' in row)
    return [{ label: sayText(t, row.label), shown: joined(row.commands, keys) }]
  const command = commandOf(row.command)
  if (!runs.ready(row.command)) return []
  const shown = joined([row.command, ...(row.also ?? [])], keys)
  if (row.bound && shown.length === 0) return []
  const label = helpLabel(t, command)
  const run = () => runs.run(row.command)
  if (row.claims) return [{ label, combo: row.claims, run }]
  const combo = comboOf(command, keys)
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
  HELP_ROWS.flatMap((row) => rowOf(row, t, keys, runs))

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

export const commandKeysSaid = (id: CommandId, keys: EditorKeys): string =>
  commandCaps(id, keys).join(keys.mac ? '' : '+')
