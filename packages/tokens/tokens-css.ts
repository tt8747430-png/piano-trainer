import { THEME_ATTRIBUTE } from './theme-attribute.ts'

type Values = Readonly<Record<string, string>>

export type Tokens = Readonly<{
  palette: Values
  day: Values
  night: Values
  contrast: Readonly<{ day: Values; night: Values }>
  theme: Values
}>

const block = (selector: string, values: Values): string =>
  `${selector} {\n${Object.entries(values)
    .map(([name, value]) => `--${name}: ${value};`)
    .join('\n')}\n}`

const dark = (values: Values): string =>
  `@media screen {\n${block(`[${THEME_ATTRIBUTE}='dark']`, values)}\n}`

export const tokensCss = (tokens: Tokens): string =>
  [
    block(':root', { ...tokens.palette, ...tokens.day }),
    dark(tokens.night),
    `@media (prefers-contrast: more) {\n${block(':root', tokens.contrast.day)}\n${dark(tokens.contrast.night)}\n}`,
    block('@theme', tokens.theme),
  ].join('\n')
