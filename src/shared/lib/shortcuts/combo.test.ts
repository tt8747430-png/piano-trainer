import { expect, it } from 'vitest'
import { comboKeys } from './combo'

it('prints the character on a key, not the name of its code', () => {
  expect(comboKeys({ code: 'Comma', mod: true }, true)).toEqual(['⌘', ','])
  expect(comboKeys({ code: 'Slash' }, false)).toEqual(['/'])
  expect(comboKeys({ code: 'KeyB', mod: true }, false)).toEqual(['Ctrl', 'B'])
  expect(comboKeys({ code: 'Digit1', alt: true }, true)).toEqual(['⌥', '1'])
})
