import { elementsIn } from './lib/elements'

const SIZED_BY = 'data-sized-by'

export const sizedBy = (
  ...panels: readonly string[]
): Readonly<Record<typeof SIZED_BY, string>> => ({
  [SIZED_BY]: panels.join(' '),
})

const sizedElements = (panel: string) =>
  elementsIn(document, `[${SIZED_BY}~="${panel}"]`, HTMLElement)

export function dragPanelSize(panel: string, size: number) {
  for (const element of sizedElements(panel))
    element.style.setProperty(`--live-${panel}`, `${size}px`)
}

const rules = new Map<string, CSSStyleRule>()
let sheet: CSSStyleSheet | undefined

function ruleOf(panel: string): CSSStyleRule | undefined {
  const known = rules.get(panel)
  if (known) return known
  if (!sheet) {
    sheet = new CSSStyleSheet()
    document.adoptedStyleSheets.push(sheet)
  }
  const rule = sheet.cssRules[sheet.insertRule(`[${SIZED_BY}~="${panel}"] {}`)]
  if (!(rule instanceof CSSStyleRule)) return undefined
  rules.set(panel, rule)
  return rule
}

export const setOnSized = (panel: string, property: string, value: string) =>
  ruleOf(panel)?.style.setProperty(property, value)

export const clearOnSized = (panel: string, property: string) =>
  ruleOf(panel)?.style.removeProperty(property)

export function keepPanelSize(panel: string, size: number) {
  setOnSized(panel, `--panel-${panel}`, `${size}px`)
  for (const element of sizedElements(panel)) element.style.removeProperty(`--live-${panel}`)
}
