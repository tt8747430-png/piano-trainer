import tokens from './tokens.json'

type Values = Readonly<Record<string, string>>

const palette: Values = tokens.palette
const day: Values = tokens.day
const REFERENCE = /var\(--([\w-]+)\)/g

const THEMES = {
  day,
  night: { ...day, ...tokens.night },
  highContrastDay: { ...day, ...tokens.contrast.day },
  highContrastNight: {
    ...day,
    ...tokens.night,
    ...tokens.contrast.day,
    ...tokens.contrast.night,
  },
} as const satisfies Record<string, Values>
export type ThemeName = keyof typeof THEMES

const isTheme = (name: string): name is ThemeName => Object.hasOwn(THEMES, name)
export const THEME_NAMES = Object.keys(THEMES).filter(isTheme)

export function paintOf(value: string, theme: ThemeName): string {
  const own: Values = THEMES[theme]
  return value.replace(REFERENCE, (whole, name: string) => {
    const next = own[name] ?? palette[name]
    return next === undefined ? whole : paintOf(next, theme)
  })
}

const channel = (hex: string, at: number) => {
  const part = Number.parseInt(hex.slice(at, at + 2), 16) / 255
  return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
}
const luminance = (hex: string) =>
  0.2126 * channel(hex, 1) + 0.7152 * channel(hex, 3) + 0.0722 * channel(hex, 5)

export function contrast(a: string, b: string): number {
  const [light = 0, dark = 0] = [luminance(a), luminance(b)].toSorted((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}
