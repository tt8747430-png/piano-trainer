import tokens from '../../../packages/tokens/tokens.json' with { type: 'json' }

const { palette } = tokens

export const THEME_COLORS = { light: palette['p-ink-0'], dark: palette['p-ink-950'] } as const

export const BAR_COLORS = { light: palette['p-ink-950'], dark: palette['p-ink-850'] } as const
