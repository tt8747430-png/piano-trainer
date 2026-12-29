import { describe, expect, it } from 'vitest'
import tokens from './tokens.json'
import { contrast, paintOf, THEME_NAMES } from './colour'
import { tokensCss } from './tokens-css'

const written =
  Object.values(
    import.meta.glob<string>('/packages/tokens/tokens.css', {
      query: '?raw',
      import: 'default',
      eager: true,
    }),
  )[0] ?? ''

const spaced = (css: string) => css.replace(/\s+/g, ' ').replace(/ ?([{};]) ?/g, '$1')

const WRITTEN = Object.values(
  import.meta.glob<string>(
    [
      '/src/**/*.{ts,tsx,css}',
      '/packages/{ui,music}/**/*.{ts,tsx,css}',
      '!/src/pages/design-system/**',
      '!/**/*.test.*',
    ],
    { query: '?raw', import: 'default', eager: true },
  ),
).join('\n')

const SOURCES = WRITTEN.replace(/^\s*--color-[\w-]+: var\(--[\w-]+\);$/gm, '')

const SET_BY_BASE_UI = /^--(anchor|available|drawer|nested|toast|transform)-/
const SET_BY_TAILWIND = /^--(container|tw)-|^--spacing$/

const found = (css: string, pattern: RegExp) =>
  Array.from(css.matchAll(pattern), ([, name]) => name ?? '')

describe('the roles', () => {
  it('are each used', () => {
    const inTokens = [tokens.day, tokens.night].flatMap((theme) => Object.values(theme)).join(' ')
    const isUsed = (name: string) =>
      new RegExp(`-${name}(?![\\w-])`).test(SOURCES) || inTokens.includes(`var(--${name})`)
    expect(Object.keys(tokens.day).filter((name) => !isUsed(name))).toEqual([])
  })
})

const KIT = import.meta.glob<string>('/packages/ui/**/*.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
})

describe('the type', () => {
  it('has three weights; only what is set in the score face is heavier', () => {
    const heavy = Object.entries(KIT).flatMap(([path, source]) =>
      source
        .split('\n')
        .filter((line) => /\bfont-(bold|extrabold|black)\b/.test(line) && !/font-score/.test(line))
        .map((line) => `${path}: ${line.trim()}`),
    )
    expect(heavy).toEqual([])
  })
})

describe('a CSS variable', () => {
  it('is defined wherever it is read without a fallback', () => {
    const defined = new Set(
      found(`${WRITTEN}\n${written}`, /(?:^|[\s;{['"`])(--[\w-]+)['"`]?\]?:/gm).concat(
        found(WRITTEN, /['"`](--[\w-]+)['"`]/g),
      ),
    )
    const endings = found(WRITTEN, /`--\$\{\w+\}(-[\w-]+)`/g)
    const beginnings = found(WRITTEN, /`(--[\w-]+-)\$\{\w+\}`/g)
    const isDefined = (name: string) =>
      beginnings.some((beginning) => name.startsWith(beginning)) ||
      endings.some((ending) => name.endsWith(ending)) ||
      (name.endsWith('-') ? [...defined].some((each) => each.startsWith(name)) : defined.has(name))
    const read = found(WRITTEN, /(?:var\(|[-:]\()(--[\w-]+)(?:\)|\$\{)/g)
    expect(
      [...new Set(read)].filter(
        (name) => !isDefined(name) && !SET_BY_BASE_UI.test(name) && !SET_BY_TAILWIND.test(name),
      ),
    ).toEqual([])
  })
})

describe('tokens.css', () => {
  it('is what tokens.json makes (npm run tokens writes it)', () => {
    expect(spaced(written)).toBe(spaced(tokensCss(tokens)))
  })

  it('names every palette colour as a hex value', () => {
    expect(Object.values(tokens.palette).filter((value) => !/^#[0-9a-f]{6}$/.test(value))).toEqual(
      [],
    )
  })
})

const TEXT_ON = {
  foreground: ['background', 'card', 'popover', 'muted', 'muted-strong', 'chosen'],
  'muted-foreground': ['background', 'card', 'popover', 'muted', 'muted-strong'],
  link: ['background', 'card', 'muted'],
  'primary-foreground': ['primary'],
  'chosen-foreground': ['chosen'],
  'destructive-foreground': ['destructive'],
  success: ['card', 'tint-green'],
  warning: ['card', 'tint-yellow'],
  'destructive-text': ['card', 'destructive-soft'],
  'inverse-foreground': ['inverse'],
  'inverse-muted': ['inverse'],
  play: ['inverse'],
  ink: [
    'play',
    'key-white',
    'key-played',
    'key-scale',
    'key-tonic',
    'role-root',
    'tint-orange-solid',
    'tint-yellow-solid',
    'tint-green-solid',
    'tint-sky-solid',
    'tint-violet-solid',
  ],
  paper: ['ink'],
  'tint-orange-text': ['tint-orange'],
  'tint-yellow-text': ['tint-yellow'],
  'tint-green-text': ['tint-green'],
  'tint-sky-text': ['tint-sky'],
  'tint-violet-text': ['tint-violet'],
} as const

const SIGNS = [
  'play-sign',
  'input',
  'ring',
  'chosen-edge',
  'primary',
  'success',
  'warning',
  'voice-1',
  'voice-2',
  'voice-3',
  'voice-4',
] as const

const KEY_COLOURS = [
  'hand-rh',
  'hand-lh',
  'hand-staff',
  'role-root',
  'role-3rd',
  'role-5th',
  'role-7th',
  'role-9th',
  'role-11th',
  'role-13th',
] as const

describe.each(THEME_NAMES)('contrast, %s', (theme) => {
  const ratio = (over: string, under: string) =>
    contrast(paintOf(`var(--${over})`, theme), paintOf(`var(--${under})`, theme))

  const least = theme.startsWith('highContrast') ? 7 : 4.5

  it(`keeps text at ${least} to 1 on each surface it is used on`, () => {
    const weak = Object.entries(TEXT_ON).flatMap(([text, surfaces]) =>
      surfaces
        .map((surface) => ({ pair: `${text} on ${surface}`, ratio: ratio(text, surface) }))
        .filter((each) => !(each.ratio >= least)),
    )
    expect(weak).toEqual([])
  })

  it(`keeps the names on coloured piano keys at ${least} to 1`, () => {
    const share = Number.parseInt(paintOf('var(--mark-wash)', theme), 10) / 100
    const part = (hex: string, at: number) => Number.parseInt(hex.slice(at, at + 2), 16)
    const washed = (over: string, under: string) =>
      `#${[1, 3, 5]
        .map((at) => Math.round(part(over, at) * share + part(under, at) * (1 - share)))
        .map((value) => value.toString(16).padStart(2, '0'))
        .join('')}`
    const weak = KEY_COLOURS.flatMap((name) => {
      const full = paintOf(`var(--${name})`, theme)
      const fills = [full, washed(full, paintOf('var(--key-white)', theme))]
      return fills.some((fill) => !(contrast(paintOf('var(--ink)', theme), fill) >= least))
        ? [name]
        : []
    })
    expect(weak).toEqual([])
  })

  it('gives every pressable colour a lower edge that shows', () => {
    const flat = ['primary', 'play', 'destructive'].filter(
      (face) => !(ratio(`${face}-lip`, face) >= 1.2),
    )
    expect(flat).toEqual([])
  })

  it('keeps the edges and signs that carry meaning at 3 to 1', () => {
    const weak = SIGNS.flatMap((sign) =>
      ['card', 'background']
        .map((surface) => ({ pair: `${sign} on ${surface}`, ratio: ratio(sign, surface) }))
        .filter((each) => !(each.ratio >= 3)),
    )
    expect(weak).toEqual([])
  })
})
