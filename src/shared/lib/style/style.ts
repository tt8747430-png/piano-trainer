import { isRecord } from '../saved'

export const STYLE_PAINTS = ['plain', 'sand', 'sky', 'grass', 'yellow', 'lilac'] as const
export type StylePaint = (typeof STYLE_PAINTS)[number]
export const STYLE_PADDINGS = ['compact', 'normal', 'roomy'] as const
export const STYLE_LAYOUTS = ['list', 'card', 'grid'] as const

export interface BlockStyle {
  readonly radius: 0 | 1 | 2 | 3 | 4
  readonly border: 0 | 1 | 2
  readonly shadow: 0 | 1 | 2
  readonly surface: StylePaint | `#${string}`
  readonly text: StylePaint | `#${string}`
  readonly padding: (typeof STYLE_PADDINGS)[number]
  readonly layout: (typeof STYLE_LAYOUTS)[number]
}

export const DEFAULT_STYLE: BlockStyle = {
  radius: 2,
  border: 1,
  shadow: 0,
  surface: 'plain',
  text: 'plain',
  padding: 'normal',
  layout: 'list',
}

export const BLOCK_PRESETS = {
  plain: DEFAULT_STYLE,
  soft: { ...DEFAULT_STYLE, radius: 4, border: 0, shadow: 1, surface: 'sky', padding: 'roomy' },
  bold: { ...DEFAULT_STYLE, radius: 1, border: 2, shadow: 2, surface: 'yellow', text: 'plain' },
  paper: { ...DEFAULT_STYLE, radius: 0, border: 1, shadow: 1, surface: 'sand', text: 'plain' },
  night: { ...DEFAULT_STYLE, radius: 3, border: 0, shadow: 2, surface: '#1d2130', text: '#f2efe6' },
} as const satisfies Record<string, BlockStyle>

export function presetOf(style: BlockStyle): BlockPreset | null {
  const found = Object.keys(BLOCK_PRESETS)
    .filter(isPreset)
    .find((preset) => sameStyle(BLOCK_PRESETS[preset], style))
  return found ?? null
}

export function sameStyle(a: BlockStyle, b: BlockStyle): boolean {
  const other = new Map(Object.entries(b))
  return Object.entries(a).every(([key, value]) => other.get(key) === value)
}
export type BlockPreset = keyof typeof BLOCK_PRESETS
const isPreset = (key: string): key is BlockPreset => key in BLOCK_PRESETS

const HEX = /^#[0-9a-f]{6}$/i

const RADII = [0, 1, 2, 3, 4] as const
const BORDERS = [0, 1, 2] as const
const SHADOWS = [0, 1, 2] as const

const isHex = (text: string): text is `#${string}` => HEX.test(text)

const colour = (value: unknown, fallback: BlockStyle['surface']): BlockStyle['surface'] => {
  if (typeof value !== 'string') return fallback
  const paint = STYLE_PAINTS.find((each) => each === value)
  if (paint) return paint
  const hex = value.toLowerCase()
  return isHex(hex) ? hex : fallback
}

const oneOf = <T>(values: readonly T[], value: unknown, fallback: T): T =>
  values.find((each) => each === value) ?? fallback

export function sanitiseStyle(value: unknown): BlockStyle {
  const saved = isRecord(value) ? value : {}
  return {
    radius: oneOf(RADII, saved.radius, DEFAULT_STYLE.radius),
    border: oneOf(BORDERS, saved.border, DEFAULT_STYLE.border),
    shadow: oneOf(SHADOWS, saved.shadow, DEFAULT_STYLE.shadow),
    surface: colour(saved.surface, DEFAULT_STYLE.surface),
    text: colour(saved.text, DEFAULT_STYLE.text),
    padding: oneOf(STYLE_PADDINGS, saved.padding, DEFAULT_STYLE.padding),
    layout: oneOf(STYLE_LAYOUTS, saved.layout, DEFAULT_STYLE.layout),
  }
}

const paintVar = (paint: BlockStyle['surface'], plain: string) =>
  paint === 'plain' ? plain : paint.startsWith('#') ? paint : `var(--paint-${paint})`

const inkVar = (paint: BlockStyle['text']) =>
  paint === 'plain'
    ? 'var(--foreground)'
    : paint.startsWith('#')
      ? paint
      : `var(--on-paint-${paint})`

export function styleVars(style: BlockStyle): Readonly<Record<`--block-${string}`, string>> {
  return {
    '--block-radius': `var(--block-radius-${style.radius})`,
    '--block-border': `${style.border}px`,
    '--block-shadow': `var(--block-shadow-${style.shadow})`,
    '--block-surface': paintVar(style.surface, 'var(--card)'),
    '--block-text': inkVar(style.text),
    '--block-padding': `var(--block-padding-${style.padding})`,
  }
}
