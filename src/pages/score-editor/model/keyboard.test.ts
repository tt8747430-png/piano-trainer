import { describe, expect, it } from 'vitest'
import { EDITOR_LETTERS, type KeyCombo } from '@/entities/settings'
import { COMMAND_LIST, combosOf, scopeOf } from '@/features/edit-score'
import type { KeyPress } from '@piano/ui/lib'
import { keyHitOf } from './keyboard'

const NAMED = /^(Arrow\w+|Enter|Escape|Backspace|Delete|Tab|Insert|Home|End|F10|ContextMenu)$/

const pressOf = ({ code, mod, alt, shift }: KeyCombo, mac: boolean): KeyPress => ({
  code,
  key: code === 'Space' ? ' ' : NAMED.test(code) ? code : code.replace(/^(Key|Digit)/, ''),
  metaKey: mac && mod === true,
  ctrlKey: !mac && mod === true,
  altKey: alt === true,
  shiftKey: shift === true,
})

const SCREEN = COMMAND_LIST.filter((command) => scopeOf(command) === 'screen')

describe('the score editor’s keyboard', () => {
  it('dispatches the registry’s command for every key it binds', () => {
    for (const letters of EDITOR_LETTERS)
      for (const mac of [true, false]) {
        const keys = { letters, mac }
        const missed = SCREEN.flatMap((command) =>
          combosOf(command, keys)
            .filter((combo) => {
              const hit = keyHitOf(pressOf(combo, mac), { layer: 'rh', caretShown: true }, keys)
              return hit === null || !('command' in hit) || hit.command !== command.id
            })
            .map((combo) => `${command.id} ${combo.code}`),
        )
        expect(missed, `${letters} ${mac ? 'mac' : 'other'}`).toEqual([])
      }
  })

  it('leaves staff-only keys silent on the chord symbols', () => {
    const keys = { letters: 'dorico', mac: true } as const
    const silent = SCREEN.filter((command) => command.staffOnlyKeys).every((command) =>
      combosOf(command, keys).every(
        (combo) =>
          keyHitOf(pressOf(combo, true), { layer: 'chords', caretShown: true }, keys) === null,
      ),
    )
    expect(silent).toBe(true)
  })

  it('reaches into the next staff with ⇧↓ while selecting, before the caret does', () => {
    const keys = { letters: 'dorico', mac: true } as const
    const press = pressOf({ code: 'ArrowDown', cap: '↓', shift: true }, true)
    expect(keyHitOf(press, { layer: 'rh', caretShown: false, selecting: true }, keys)).toEqual({
      edit: { type: 'reachStaff', direction: -1, far: false },
    })
    expect(keyHitOf(press, { layer: 'rh', caretShown: true }, keys)).toEqual({
      command: 'score/caret-below',
    })
  })

  it.each(['score/step-up', 'score/delete', 'score/delete-back'] as const)(
    'leaves the default key of %s silent once the command has none',
    (id) => {
      const usual = COMMAND_LIST.filter((command) => command.id === id).flatMap((command) =>
        combosOf(command, { letters: 'dorico', mac: true }),
      )
      const keys = { letters: 'dorico', mac: true, chosen: { [id]: null } } as const
      const hits = usual.map((combo) =>
        keyHitOf(pressOf(combo, true), { layer: 'rh', caretShown: true }, keys),
      )
      expect(hits).toEqual([null])
    },
  )
})
