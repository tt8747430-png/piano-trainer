export interface NamedTransposition {
  readonly chromatic: number
  readonly key: string
}

const WIND =
  /clarinet|\bcl\b|trumpet|\btpt\b|\btp\b|cornet|flugel|horn|\bhn\b|sax|cor anglais|english horn|euphonium|baritone|tenor horn|alto flute|bass flute/i

const IN_KEY: Readonly<Record<string, number>> = {
  'B♭': -2,
  A: -3,
  G: -5,
  F: -7,
  E: -8,
  'E♭': 3,
  D: 2,
  C: 0,
}

const SAXES: readonly (readonly [RegExp, number, string])[] = [
  [/soprano sax/i, -2, 'B♭'],
  [/alto sax/i, -9, 'E♭'],
  [/tenor sax/i, -14, 'B♭'],
  [/baritone sax|bari sax/i, -21, 'E♭'],
]

const spelled = (letter: string, flat: string | undefined) =>
  `${letter.toUpperCase()}${flat ? '♭' : ''}`

export function namedTransposition(name: string): NamedTransposition | null {
  if (!WIND.test(name)) return null
  for (const [pattern, chromatic, key] of SAXES) if (pattern.test(name)) return { chromatic, key }
  const named =
    /\bin\s+([A-G])\s*(♭|b|flat|-flat)?(?![a-z])/i.exec(name) ??
    /(?:^|\s)([A-G])\s*(♭|b|flat)?\s+(?:clarinet|trumpet|cornet|horn|cl\b|tpt\b)/i.exec(name)
  if (named?.[1]) {
    const key = spelled(named[1], named[2])
    const chromatic = IN_KEY[key]
    return chromatic === undefined || chromatic === 0 ? null : { chromatic, key }
  }
  if (/english horn|cor anglais/i.test(name)) return { chromatic: -7, key: 'F' }
  if (/\bhorn\b|\bhn\b/i.test(name) && !/tenor horn|english/i.test(name))
    return { chromatic: -7, key: 'F' }
  if (/clarinet|trumpet|cornet|flugel/i.test(name) && !/bass clarinet/i.test(name))
    return { chromatic: -2, key: 'B♭' }
  return null
}
