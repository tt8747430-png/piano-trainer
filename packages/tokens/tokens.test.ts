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
  foreground: ['background', 'section', 'card', 'popover', 'muted', 'pressed'],
  'muted-foreground': ['background', 'section', 'card', 'popover', 'muted', 'muted-hover'],
  link: ['background', 'card', 'muted'],
  'primary-foreground': ['primary', 'primary-hover'],
  'play-foreground': ['play', 'play-hover'],
  'chosen-foreground': ['chosen'],
  'chosen-solid-foreground': ['chosen-solid'],
  'success-foreground': ['success'],
  'destructive-foreground': ['destructive'],
  success: ['card', 'success-soft'],
  warning: ['card', 'warning-soft'],
  info: ['card', 'info-soft'],
  'destructive-text': ['card', 'destructive-soft'],
  'inverse-foreground': ['inverse'],
  'inverse-muted': ['inverse'],
  'inverse-link': ['inverse'],
  'tint-orange-text': ['tint-orange'],
  'tint-yellow-text': ['tint-yellow'],
  'tint-green-text': ['tint-green'],
  'tint-sky-text': ['tint-sky'],
  'tint-violet-text': ['tint-violet'],
} as const

const SIGNS = [
  'input',
  'ring',
  'control-off',
  'chosen-edge',
  'chosen-solid',
  'primary',
  'success',
  'warning',
  'correct',
  'wrong',
  'off-beat',
  'playhead',
  'hand-rh-ink',
  'hand-lh-ink',
  'hand-staff-ink',
  'voice-1',
  'voice-2',
  'voice-3',
  'voice-4',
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

  it('keeps the edges and signs that carry meaning at 3 to 1', () => {
    const weak = SIGNS.flatMap((sign) =>
      ['card', 'background']
        .map((surface) => ({ pair: `${sign} on ${surface}`, ratio: ratio(sign, surface) }))
        .filter((each) => !(each.ratio >= 3)),
    )
    expect(weak).toEqual([])
  })
})
