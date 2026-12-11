import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  type Color,
  differenceCiede2000,
  filterDeficiencyDeuter,
  filterDeficiencyProt,
  filterDeficiencyTrit,
  parse,
} from 'culori'
import { describe, expect, it } from 'vitest'

const TOKENS = readFileSync(resolve(import.meta.dirname, 'tokens.css'), 'utf8')
const primitive = (name: string): Color => {
  const found = parse(new RegExp(`--p-${name}:\\s*(#[0-9a-f]{6})`).exec(TOKENS)?.[1] ?? '')
  if (!found) throw new Error(`no --p-${name} in tokens.css`)
  return found
}

const SIGHTS: Readonly<Record<string, (colour: Color) => Color>> = {
  full: (colour: Color) => colour,
  protanopia: filterDeficiencyProt(1),
  deuteranopia: filterDeficiencyDeuter(1),
  tritanopia: filterDeficiencyTrit(1),
}

const APART = 10

const dE = differenceCiede2000()
const apart = (a: Color, b: Color) =>
  Object.values(SIGHTS).every((sight) => dE(sight(a), sight(b)) > APART)

const PAIRS: readonly (readonly [string, string, string])[] = [
  ['right hand, left hand', 'brick', 'lilac'],
  ['home, tension', 'grass', 'lilac'],
  ['away, tension', 'sand', 'lilac'],
  ['right, wrong', 'grass', 'crimson'],
  ['right, missed', 'grass', 'ink-soft'],
  ['wrong, early or late', 'crimson', 'yellow'],
  ['early or late, missed', 'yellow', 'ink-soft'],
  ['wrong, missed', 'crimson', 'ink-soft'],
]

const SHAPED: readonly (readonly [string, string, string, string])[] = [
  ['home, away', 'grass', 'sand', 'the numeral, and the legend that names each role'],
  ['right, early or late', 'grass', 'yellow', 'the verdict shapes ● ◂ ▸'],
]

describe('the palette for colour-blind eyes', () => {
  it.each(PAIRS)('%s read apart to every eye', (_, a, b) => {
    expect(apart(primitive(a), primitive(b))).toBe(true)
  })

  it.each(SHAPED)('%s merge for some eyes, so they part by %s too', (_, a, b) => {
    expect(apart(primitive(a), primitive(b))).toBe(false)
  })
})
