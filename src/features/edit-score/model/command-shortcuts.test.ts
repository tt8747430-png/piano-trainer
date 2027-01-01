import { describe, expect, it } from 'vitest'
import { COMMAND_LIST, type CommandId } from './commands'
import { commandCaps } from './command-keys'
import { i18n } from '@/shared/i18n'
import { boundShortcuts, commandLabel, helpShortcuts } from './command-shortcuts'
import { CHOSEN_MENU, PLACE_MENU, type MenuEntry, type MenuGroups } from './score-menu'

const NAMESPACES: ['editor', 'music'] = ['editor', 'music']
const t = i18n.getFixedT('en', NAMESPACES)
const DORICO_MAC = { letters: 'dorico', mac: true } as const

const menuCommands = (groups: MenuGroups): readonly CommandId[] => {
  const of = (entry: MenuEntry): readonly CommandId[] =>
    'command' in entry ? [entry.command] : 'sub' in entry ? entry.entries.flatMap(of) : []
  return groups.flat().flatMap(of)
}

describe('the shortcuts help and the action search', () => {
  it('list each command under its registry words and keys, and run it by id', () => {
    const ran: CommandId[] = []
    const rows = helpShortcuts(t, DORICO_MAC, { ready: () => true, run: (id) => ran.push(id) })
    const tie = rows.find((row) => row.label === 'Tie')
    expect(tie && 'shown' in tie ? tie.shown : null).toEqual(commandCaps('score/tie', DORICO_MAC))
    tie?.run?.()
    expect(ran).toEqual(['score/tie'])
  })

  it('draws a key that cannot act on this letter set nowhere, never greyed', () => {
    const labels = (letters: 'dorico' | 'piano') =>
      helpShortcuts(t, { letters, mac: true }, { ready: () => true, run: () => undefined }).map(
        (row) => row.label,
      )
    expect(labels('dorico')).toContain('End the tuplet')
    expect(labels('piano')).not.toContain('End the tuplet')
  })

  it('leaves the canvas’s hand and zoom out until the canvas can take them', () => {
    const rows = helpShortcuts(t, DORICO_MAC, {
      ready: (id) => id !== 'score/zoom-in',
      run: () => undefined,
    })
    expect(rows.map((row) => row.label)).not.toContain(t('music:sheet.canvas.zoomIn'))
  })

  it('binds the score menu to ⇧F10 and, unlisted, the menu key', () => {
    const rows = boundShortcuts(t, 'score/score-menu', DORICO_MAC, () => undefined)
    expect(rows.map((row) => ('combo' in row ? [row.combo, row.hidden ?? false] : null))).toEqual([
      [{ code: 'F10', shift: true }, false],
      [{ code: 'ContextMenu' }, true],
    ])
  })
})

describe('the score menu', () => {
  it('lists registered commands only, each once per menu', () => {
    for (const menu of [CHOSEN_MENU, PLACE_MENU]) {
      const ids = menuCommands(menu)
      expect(new Set(ids).size).toBe(ids.length)
      expect(ids.every((id) => COMMAND_LIST.some((command) => command.id === id))).toBe(true)
    }
  })

  it('fits beside a note: at most eleven rows before the groups open', () => {
    for (const menu of [CHOSEN_MENU, PLACE_MENU]) expect(menu.flat().length).toBeLessThan(12)
  })

  it('names its items with the registry’s labels', () => {
    const tie = COMMAND_LIST.find((command) => command.id === 'score/tie')
    expect(tie && commandLabel(t, tie)).toBe('Tie')
    expect(menuCommands(CHOSEN_MENU)).toContain('score/tie')
  })
})
