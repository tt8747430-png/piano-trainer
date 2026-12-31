import { describe, expect, it } from 'vitest'
import { COMMAND_LIST, combosOf, type CommandId, type EditorKeys } from '@/features/edit-score'
import { EDITOR_LETTERS } from '@/entities/settings'
import { isReserved, type KeyPress } from '@piano/ui/lib'
import { answerToPress } from './answer-to-press'

const press = (code: string, key: string, held: Partial<KeyPress> = {}): KeyPress => ({
  code,
  key,
  metaKey: false,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
  ...held,
})

const MAC: EditorKeys = { letters: 'dorico', mac: true }
const nowhere = () => null
const ask = (pressed: KeyPress, id: CommandId = 'score/lasso', keys = MAC) =>
  answerToPress(pressed, id, keys, nowhere)

describe('the answer to the keys pressed for a command', () => {
  it('takes a free combination by its physical key, on a Russian layout as on a Latin one', () => {
    const combo = { code: 'KeyJ', cap: 'J', mod: true }
    expect(ask(press('KeyJ', 'j', { metaKey: true }))).toEqual({ kind: 'free', combo })
    expect(ask(press('KeyJ', 'о', { metaKey: true }))).toEqual({ kind: 'free', combo })
  })

  it('writes a letter as the keyboard prints it, and a sign as the default shortcuts do', () => {
    expect(ask(press('KeyY', 'z', { metaKey: true }))).toMatchObject({ combo: { cap: 'Z' } })
    expect(ask(press('BracketLeft', '{', { shiftKey: true, metaKey: true }))).toMatchObject({
      combo: { cap: '{' },
    })
  })

  it('names the command that has the combination', () => {
    expect(ask(press('KeyT', 't'))).toMatchObject({ kind: 'held', by: 'score/tie' })
    expect(ask(press('KeyT', 't'), 'score/tie')).toMatchObject({ kind: 'free' })
  })

  it.each([
    ['the letter of a note', press('KeyC', 'c'), 'shortcuts.pitch'],
    ['Space', press('Space', ' '), 'shortcuts.play'],
    ['an arrow', press('ArrowLeft', 'ArrowLeft', { shiftKey: true }), 'shortcuts.extend'],
    ['an interval', press('Digit3', '£', { altKey: true }), 'shortcuts.intervalUp'],
  ])('refuses %s, saying what it does', (_, pressed, does) => {
    expect(ask(pressed)).toMatchObject({ kind: 'fixed', does })
  })

  it('refuses the plain letters that play the piano', () => {
    const keys: EditorKeys = { letters: 'piano', mac: true }
    expect(ask(press('KeyJ', 'j'), 'score/lasso', keys)).toMatchObject({ kind: 'piano' })
  })

  it.each([
    ['⌘W on a Mac', press('KeyW', 'w', { metaKey: true }), true, 'reserved'],
    ['Ctrl+T elsewhere', press('KeyT', 't', { ctrlKey: true }), false, 'reserved'],
    ['⌃ on a Mac', press('KeyJ', 'j', { ctrlKey: true }), true, 'modifier'],
    ['the Windows key', press('KeyJ', 'j', { metaKey: true }), false, 'modifier'],
  ])('refuses %s, which never reaches the page', (_, pressed, mac, kind) => {
    expect(ask(pressed, 'score/lasso', { letters: 'dorico', mac })).toMatchObject({ kind })
  })

  it('refuses a combination another part of the screen uses, and names it', () => {
    const print = press('KeyP', 'p', { metaKey: true })
    expect(answerToPress(print, 'score/lasso', MAC, () => 'Print')).toMatchObject({
      kind: 'elsewhere',
      does: 'Print',
    })
  })

  it('waits while only modifiers are held', () => {
    expect(ask(press('ShiftLeft', 'Shift', { shiftKey: true }))).toBeNull()
  })

  it('reserves none of the default shortcuts', () => {
    for (const letters of EDITOR_LETTERS)
      for (const mac of [true, false]) {
        const reserved = COMMAND_LIST.filter((command) =>
          combosOf(command, { letters, mac }).some((combo) =>
            isReserved(
              press(combo.code, '', {
                metaKey: mac && combo.mod === true,
                ctrlKey: !mac && combo.mod === true,
                altKey: combo.alt === true,
                shiftKey: combo.shift === true,
              }),
              mac,
            ),
          ),
        )
        expect(reserved.map((command) => command.id)).toEqual([])
      }
  })
})
