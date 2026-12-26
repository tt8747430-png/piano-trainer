import { expect, it } from 'vitest'
import { wholeName } from './whole-name'

const spaced = (line: string) => line.replaceAll('\u00a0', '_').replaceAll('\u2060', '')

it('keeps a name that fits a line on that line', () => {
  expect(spaced(wholeName('си-бемоль фригийский'))).toBe('си-бемоль_фригийский')
  expect(spaced(wholeName('F♯ natural minor'))).toBe('F♯_natural_minor')
})

it('lets a longer name wrap, but never right after its root', () => {
  expect(spaced(wholeName('соль минорная шестая уменьшённая гамма'))).toBe(
    'соль_минорная шестая уменьшённая гамма',
  )
  expect(spaced(wholeName('ре фригийский доминантовый'))).toBe('ре_фригийский доминантовый')
})
