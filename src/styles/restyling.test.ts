import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

const RESTYLES_EVERY_ROW = [
  ['asks for a later sibling', /:has\(\s*~/],
  [
    'reaches from the root to an attribute',
    /(?:^|[\s,{}]):root[^\s,{]*:has\((?:[^()]|\([^()]*\))*\)\s+(?:[^{,.]*)\[/m,
  ],
] as const

it.each(RESTYLES_EVERY_ROW)(
  'has no rule that %s: any change would restyle the whole page',
  (_, rule) => {
    const css = readFileSync(new URL('./theme.css', import.meta.url), 'utf8')
    expect(rule.exec(css)?.[0] ?? null).toBeNull()
  },
)
