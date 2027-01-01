interface NamedTransposition {
  readonly chromatic: number
  readonly key: string
}

type ByKey = Readonly<Record<string, number>>

interface Wind {
  readonly name: RegExp
  readonly usual?: string
  readonly inKey: ByKey
  readonly inBassClef?: ByKey
}

const HORN: ByKey = {
  'C alto': 0,
  C: -12,
  D: -10,
  'E♭': -9,
  E: -8,
  F: -7,
  G: -5,
  'A♭': -4,
  A: -3,
  'B♭': -2,
  'B♭ basso': -14,
}
const TRUMPET: ByKey = { F: 5, E: 4, 'E♭': 3, D: 2, C: 0, 'B♭': -2, A: -3 }
const CLARINET: ByKey = { 'A♭': 8, 'E♭': 3, D: 2, C: 0, 'B♭': -2, A: -3, G: -5 }
const EUPHONIUM = { inKey: { 'B♭': -14 }, inBassClef: { 'B♭': 0 } } as const

const WINDS: readonly Wind[] = [
  { name: /(?<!mezzo-? ?)soprano sax/i, usual: 'B♭', inKey: { 'B♭': -2 } },
  { name: /alto sax/i, usual: 'E♭', inKey: { 'E♭': -9 } },
  { name: /tenor sax/i, usual: 'B♭', inKey: { 'B♭': -14 } },
  { name: /bari(?:tone)? sax/i, usual: 'E♭', inKey: { 'E♭': -21 } },
  { name: /\bbass sax/i, usual: 'B♭', inKey: { 'B♭': -26 } },
  { name: /\bsax/i, inKey: { 'B♭': -14, 'E♭': -9 } },
  { name: /english horn|cor anglais|basset horn/i, usual: 'F', inKey: { F: -7 } },
  { name: /\b(?:tenor|alto) horn/i, usual: 'E♭', inKey: { 'E♭': -9, F: -7 } },
  { name: /euphonium|baritone horn/i, usual: 'B♭', ...EUPHONIUM },
  { name: /\bbaritone\b/i, ...EUPHONIUM },
  { name: /fl[uü]gel/i, usual: 'B♭', inKey: { 'B♭': -2 } },
  { name: /\b(?:horn|hn)\b/i, usual: 'F', inKey: HORN },
  { name: /\bhorns\b/i, inKey: HORN },
  {
    name: /bass trumpet/i,
    usual: 'B♭',
    inKey: { 'E♭': -9, D: -10, C: -12, 'B♭': -14 },
  },
  { name: /piccolo trumpet/i, usual: 'B♭', inKey: { 'B♭': 10, A: 9 } },
  { name: /trumpet/i, usual: 'B♭', inKey: TRUMPET },
  { name: /\b(?:tpt|tp)\b/i, inKey: TRUMPET },
  { name: /\bcornet/i, usual: 'B♭', inKey: { 'E♭': 3, C: 0, 'B♭': -2, A: -3 } },
  { name: /basset clarinet/i, usual: 'A', inKey: { A: -3 } },
  { name: /contra-? ?alto clarinet/i, usual: 'E♭', inKey: { 'E♭': -21 } },
  { name: /contra-? ?bass clarinet/i, usual: 'B♭', inKey: { 'B♭': -26 } },
  { name: /alto clarinet/i, usual: 'E♭', inKey: { 'E♭': -9 } },
  {
    name: /bass cl(?:arinet)?\b/i,
    usual: 'B♭',
    inKey: { 'B♭': -14, A: -15 },
    inBassClef: { 'B♭': -2, A: -3 },
  },
  { name: /clarinet/i, usual: 'B♭', inKey: CLARINET },
  { name: /\bcl\b/i, inKey: CLARINET },
  { name: /alto flute/i, usual: 'G', inKey: { G: -5 } },
]

const KEY_AFTER = /\bin\s+([A-G])\s*(♭|b|-?flat)?(?![a-z])(?:\s+(alto|basso)\b)?/i
const KEY_BEFORE =
  /(?:^|\s)([A-G])\s*(♭|b|-?flat)?\s+(?:[a-z-]+\s+)?(?:clarinet|trumpet|cornet|horn|flugelhorn|sax|flute|euphonium|baritone|cl\b|tpt\b)/i

export function namedTransposition(name: string, inBassClef: boolean): NamedTransposition | null {
  const wind = WINDS.find((each) => each.name.test(name))
  if (!wind) return null
  const [, letter, flat, register = ''] = KEY_AFTER.exec(name) ?? KEY_BEFORE.exec(name) ?? []
  const key = letter ? `${letter.toUpperCase()}${flat ? '♭' : ''}` : wind.usual
  if (key === undefined) return null
  const inKey = (inBassClef && wind.inBassClef) || wind.inKey
  const chromatic = inKey[`${key} ${register.toLowerCase()}`] ?? inKey[key]
  return chromatic ? { chromatic, key } : null
}
