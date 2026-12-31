import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

it('looks for nothing inside a note with :has(), which would restyle every note on every tick', () => {
  const css = readFileSync(new URL('./score.css', import.meta.url), 'utf8')
  expect(css.split('\n').filter((line) => line.includes(':has('))).toEqual([])
})
