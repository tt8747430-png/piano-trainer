import { describe, expect, it } from 'vitest'
import type { KeyPress } from '@/shared/lib/shortcuts'
import { shortcutOf, toolCaps, type EditorKeys } from './shortcuts'

const press = (code: string, key: string, mods: Partial<KeyPress> = {}): KeyPress => ({
  code,
  key,
  metaKey: false,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
  ...mods,
})

const DORICO: EditorKeys = { letters: 'dorico', mac: true }
const PIANO: EditorKeys = { letters: 'piano', mac: true }
const OFF_MAC: EditorKeys = { letters: 'dorico', mac: false }

describe('shortcutOf', () => {
  it('chooses a value by 2 to 9, 64th to breve, the dot by the full stop, a rest by the comma, as Dorico’s', () => {
    expect(shortcutOf(press('Digit2', '2'), 'rh', DORICO)).toEqual({ type: 'value', value: 64 })
    expect(shortcutOf(press('Digit5', '5'), 'lh', DORICO)).toEqual({ type: 'value', value: 8 })
    expect(shortcutOf(press('Digit6', '6'), 'staff0', PIANO)).toEqual({ type: 'value', value: 4 })
    expect(shortcutOf(press('Digit8', '8'), 'lh', DORICO)).toEqual({ type: 'value', value: 1 })
    expect(shortcutOf(press('Digit9', '9'), 'rh', DORICO)).toEqual({ type: 'value', value: 0.5 })
    expect(shortcutOf(press('Digit1', '1'), 'rh', DORICO)).toEqual({ type: 'noValue' })
    expect(shortcutOf(press('Period', '.'), 'staff0', DORICO)).toEqual({ type: 'dot' })
    expect(shortcutOf(press('Period', '.', { altKey: true }), 'staff0', DORICO)).toEqual({
      type: 'cycleDots',
    })
    expect(shortcutOf(press('Comma', ','), 'staff0', PIANO)).toEqual({ type: 'rest' })
    expect(shortcutOf(press('Slash', '/'), 'rh', DORICO)).toEqual({
      type: 'grace',
      kind: 'appoggiatura',
    })
    expect(shortcutOf(press('Slash', '/', { altKey: true }), 'rh', DORICO)).toEqual({
      type: 'grace',
      kind: 'acciaccatura',
    })
    expect(shortcutOf(press('Digit3', '#', { shiftKey: true }), 'rh', DORICO)).toEqual({
      type: 'tuplet',
      num: 3,
    })
    expect(shortcutOf(press('Semicolon', ';'), 'rh', DORICO)).toEqual({
      type: 'field',
      field: 'tuplet',
    })
  })

  it('writes the accidentals by 0 = −, respells with Alt, and the articulations by Dorico’s brackets', () => {
    expect(shortcutOf(press('Digit0', '0'), 'rh', DORICO)).toEqual({
      type: 'accidental',
      accidental: 0,
    })
    expect(shortcutOf(press('Equal', '='), 'rh', DORICO)).toEqual({
      type: 'accidental',
      accidental: 1,
    })
    expect(shortcutOf(press('Minus', '-'), 'rh', DORICO)).toEqual({
      type: 'accidental',
      accidental: -1,
    })
    expect(shortcutOf(press('Equal', '=', { altKey: true }), 'rh', DORICO)).toEqual({
      type: 'respell',
    })
    expect(shortcutOf(press('Minus', '-', { altKey: true }), 'rh', DORICO)).toEqual({
      type: 'respell',
    })
    expect(shortcutOf(press('BracketLeft', '['), 'rh', DORICO)).toEqual({
      type: 'mark',
      mark: { kind: 'articulation', articulation: 'accent' },
    })
    expect(shortcutOf(press('BracketRight', ']'), 'rh', PIANO)).toEqual({
      type: 'mark',
      mark: { kind: 'articulation', articulation: 'staccato' },
    })
    expect(shortcutOf(press('Backslash', '\\'), 'rh', DORICO)).toEqual({
      type: 'mark',
      mark: { kind: 'articulation', articulation: 'tenuto' },
    })
  })

  it('writes A to G as Dorico’s: the nearest, Shift Alt above, Control below on a Mac, Ctrl Alt elsewhere', () => {
    expect(shortcutOf(press('KeyC', 'c'), 'rh', DORICO)).toEqual({
      type: 'pitch',
      letter: 'C',
      toward: 'near',
    })
    expect(shortcutOf(press('KeyG', 'G', { shiftKey: true, altKey: true }), 'rh', DORICO)).toEqual({
      type: 'pitch',
      letter: 'G',
      toward: 'above',
    })
    expect(shortcutOf(press('KeyE', 'e', { ctrlKey: true }), 'staff0', DORICO)).toEqual({
      type: 'pitch',
      letter: 'E',
      toward: 'below',
    })
    expect(
      shortcutOf(press('KeyE', 'e', { ctrlKey: true, altKey: true }), 'staff0', OFF_MAC),
    ).toEqual({ type: 'pitch', letter: 'E', toward: 'below' })
    expect(shortcutOf(press('KeyC', 'c', { ctrlKey: true }), 'staff0', OFF_MAC)).toEqual({
      type: 'clip',
      edit: 'copy',
    })
    expect(shortcutOf(press('KeyC', 'c'), 'chords', DORICO)).toBeNull()
  })

  it('runs Dorico’s single letters, and Shift with a letter its popovers', () => {
    expect(shortcutOf(press('KeyT', 't'), 'rh', DORICO)).toEqual({ type: 'tie' })
    expect(shortcutOf(press('KeyS', 's'), 'rh', DORICO)).toEqual({ type: 'line', line: 'slur' })
    expect(shortcutOf(press('KeyR', 'r'), 'rh', DORICO)).toEqual({ type: 'repeat' })
    expect(shortcutOf(press('KeyU', 'u'), 'rh', DORICO)).toEqual({ type: 'scissors' })
    expect(shortcutOf(press('KeyV', 'v'), 'rh', DORICO)).toEqual({ type: 'voice' })
    expect(shortcutOf(press('KeyN', 'n'), 'rh', DORICO)).toEqual({ type: 'cross', to: 'upper' })
    expect(shortcutOf(press('KeyP', 'p'), 'rh', DORICO)).toEqual({ type: 'play' })
    expect(shortcutOf(press('KeyI', 'i'), 'staff0', DORICO)).toEqual({
      type: 'mode',
      mode: 'insert',
      toggles: true,
    })
    expect(shortcutOf(press('KeyI', 'i'), 'chords', DORICO)).toBeNull()
    expect(shortcutOf(press('KeyQ', 'q'), 'rh', DORICO)).toEqual({
      type: 'mode',
      mode: 'chord',
      toggles: true,
    })
    expect(shortcutOf(press('KeyQ', 'Q', { shiftKey: true }), 'chords', DORICO)).toEqual({
      type: 'field',
      field: 'chord',
    })
    expect(shortcutOf(press('KeyL', 'L', { shiftKey: true }), 'rh', DORICO)).toEqual({
      type: 'field',
      field: 'lyrics',
    })
    expect(shortcutOf(press('KeyF', 'F', { shiftKey: true }), 'rh', PIANO)).toEqual({
      type: 'field',
      field: 'fingering',
    })
    expect(shortcutOf(press('KeyD', 'd', { metaKey: true }), 'rh', DORICO)).toEqual({
      type: 'deselect',
    })
  })

  it('leaves the piano its typing keys when the letters play it, Dorico’s letters moving to their modified keys', () => {
    for (const code of [
      'KeyA',
      'KeyC',
      'KeyT',
      'KeyS',
      'KeyP',
      'KeyZ',
      'KeyX',
      'Semicolon',
      'Quote',
    ])
      expect(shortcutOf(press(code, code.slice(-1).toLowerCase()), 'staff0', PIANO)).toBeNull()
    expect(shortcutOf(press('KeyT', 't', { altKey: true }), 'rh', PIANO)).toEqual({ type: 'tie' })
    expect(shortcutOf(press('KeyS', 'S', { shiftKey: true }), 'rh', PIANO)).toEqual({
      type: 'line',
      line: 'slur',
    })
    expect(shortcutOf(press('Semicolon', ':', { shiftKey: true }), 'rh', PIANO)).toEqual({
      type: 'field',
      field: 'tuplet',
    })
    expect(shortcutOf(press('Insert', 'Insert'), 'rh', PIANO)).toEqual({
      type: 'mode',
      mode: 'insert',
      toggles: true,
    })
    expect(toolCaps('tie', PIANO)).toEqual(['⌥', 'T'])
    expect(toolCaps('tie', DORICO)).toEqual(['T'])
    expect(toolCaps('play', PIANO)).toEqual([])
  })

  it('edits bars by Alt Enter, Cmd Shift Enter, Cmd Backspace, Cmd Enter, and repeats by Shift Alt [ ]', () => {
    const mod = { metaKey: true }
    expect(shortcutOf(press('Enter', 'Enter', { altKey: true }), 'rh', DORICO)).toEqual({
      type: 'bars',
      edit: 'insert',
    })
    expect(shortcutOf(press('Enter', 'Enter', { ...mod, shiftKey: true }), 'rh', DORICO)).toEqual({
      type: 'bars',
      edit: 'insertEnd',
    })
    expect(shortcutOf(press('Backspace', 'Backspace', mod), 'chords', DORICO)).toEqual({
      type: 'bars',
      edit: 'delete',
    })
    expect(shortcutOf(press('Enter', 'Enter', mod), 'staff0', DORICO)).toEqual({
      type: 'bars',
      edit: 'newLine',
    })
    expect(
      shortcutOf(press('BracketLeft', '{', { shiftKey: true, altKey: true }), 'chords', DORICO),
    ).toEqual({ type: 'barMarks', choice: 'repeatStart' })
  })

  it('moves the caret: a step, Cmd a bar, Home and End to the ends, Shift extending', () => {
    expect(shortcutOf(press('ArrowRight', 'ArrowRight'), 'staff0', DORICO)).toEqual({
      type: 'move',
      by: 'step',
      direction: 1,
      extend: false,
    })
    expect(
      shortcutOf(press('ArrowLeft', 'ArrowLeft', { metaKey: true }), 'chords', DORICO),
    ).toEqual({ type: 'move', by: 'bar', direction: -1, extend: false })
    expect(
      shortcutOf(press('ArrowLeft', 'ArrowLeft', { altKey: true }), 'chords', DORICO),
    ).toBeNull()
    expect(
      shortcutOf(press('ArrowRight', 'ArrowRight', { shiftKey: true }), 'rh', DORICO),
    ).toMatchObject({ type: 'move', extend: true })
    expect(shortcutOf(press('Home', 'Home', { shiftKey: true }), 'lh', DORICO)).toEqual({
      type: 'move',
      by: 'end',
      direction: -1,
      extend: true,
    })
  })

  it('moves notes by Dorico’s arrows: Alt a step, Shift Alt a semitone, Cmd Alt an octave', () => {
    expect(shortcutOf(press('ArrowUp', 'ArrowUp', { altKey: true }), 'staff0', DORICO)).toEqual({
      type: 'step',
      steps: 1,
    })
    expect(
      shortcutOf(press('ArrowDown', 'ArrowDown', { altKey: true, shiftKey: true }), 'rh', DORICO),
    ).toEqual({ type: 'shift', semitones: -1 })
    expect(
      shortcutOf(press('ArrowUp', 'ArrowUp', { altKey: true, metaKey: true }), 'lh', DORICO),
    ).toEqual({ type: 'shift', semitones: 12 })
    expect(shortcutOf(press('ArrowUp', 'ArrowUp', { altKey: true }), 'chords', DORICO)).toBeNull()
  })

  it('walks the chord then the staves with ↑ ↓, Cmd a staff, Shift both staves, as Dorico’s', () => {
    expect(shortcutOf(press('ArrowUp', 'ArrowUp'), 'rh', DORICO)).toEqual({
      type: 'chordNote',
      direction: 1,
      onward: true,
    })
    expect(
      shortcutOf(press('ArrowDown', 'ArrowDown', { metaKey: true }), 'chords', DORICO),
    ).toEqual({ type: 'staff', direction: -1 })
    expect(shortcutOf(press('ArrowDown', 'ArrowDown', { shiftKey: true }), 'rh', DORICO)).toEqual({
      type: 'bothStaves',
    })
    expect(
      shortcutOf(
        press('ArrowUp', 'ArrowUp', { metaKey: true, altKey: true, shiftKey: true }),
        'rh',
        DORICO,
      ),
    ).toEqual({ type: 'voiceStep', direction: 1 })
    expect(shortcutOf(press('Escape', 'Escape'), 'staff0', DORICO)).toEqual({ type: 'deselect' })
  })

  it('deletes back with Backspace and what is chosen with Delete, undoes, redoes and copies', () => {
    expect(shortcutOf(press('Backspace', 'Backspace'), 'chords', DORICO)).toEqual({
      type: 'delete',
      back: true,
    })
    expect(shortcutOf(press('Delete', 'Delete'), 'staff0', DORICO)).toEqual({ type: 'delete' })
    expect(shortcutOf(press('KeyZ', 'z', { metaKey: true }), 'staff0', DORICO)).toEqual({
      type: 'undo',
    })
    expect(shortcutOf(press('KeyY', 'y', { ctrlKey: true }), 'staff0', OFF_MAC)).toEqual({
      type: 'redo',
    })
    expect(shortcutOf(press('KeyV', 'v', { metaKey: true }), 'chords', DORICO)).toEqual({
      type: 'clip',
      edit: 'paste',
    })
  })

  it('reads Dorico’s number pad as the top row', () => {
    expect(shortcutOf(press('Numpad6', '6'), 'rh', DORICO)).toEqual({ type: 'value', value: 4 })
    expect(shortcutOf(press('Numpad0', '0'), 'rh', DORICO)).toEqual({
      type: 'accidental',
      accidental: 0,
    })
    expect(shortcutOf(press('NumpadDecimal', '.', { altKey: true }), 'rh', DORICO)).toEqual({
      type: 'cycleDots',
    })
  })
})
