export const FORCED = 'data-forced'

const PSEUDO = {
  hover: ':hover',
  focus: ':focus(?:-visible)?',
  pressed: ':active',
} as const

export type ForcedState = keyof typeof PSEUDO

export const FORCED_STATES = ['hover', 'focus', 'pressed'] as const satisfies ForcedState[]

const patternOf = (state: ForcedState) => new RegExp(`(?<!\\\\)${PSEUDO[state]}(?![\\w-])`, 'g')

const PATTERN = {
  hover: patternOf('hover'),
  focus: patternOf('focus'),
  pressed: patternOf('pressed'),
} as const

function forcedSelector(selector: string, state: ForcedState): string {
  return selector.replace(PATTERN[state], (pseudo) => `:is(${pseudo}, [${FORCED}='${state}'])`)
}

const painted: Record<ForcedState, Set<string>> = {
  hover: new Set(),
  focus: new Set(),
  pressed: new Set(),
}
const read = new WeakSet<CSSStyleSheet>()

function rewrite(rules: CSSRuleList, parent: string, applies: boolean) {
  for (const rule of rules) {
    if (rule instanceof CSSStyleRule) {
      const own = rule.selectorText
      const whole = own.includes('&') ? own.replaceAll('&', `:is(${parent || '*'})`) : own
      let next = own
      for (const state of FORCED_STATES) {
        const forced = forcedSelector(next, state)
        if (forced === next) continue
        next = forced
        if (applies) painted[state].add(whole.replace(PATTERN[state], ':is(*)'))
      }
      if (next !== own) rule.selectorText = next
      rewrite(rule.cssRules, whole, applies)
    } else if (rule instanceof CSSMediaRule) {
      rewrite(rule.cssRules, parent, applies && matchMedia(rule.conditionText).matches)
    } else if (rule instanceof CSSGroupingRule) {
      rewrite(rule.cssRules, parent, applies)
    }
  }
}

function readSheets() {
  for (const sheet of document.styleSheets) {
    if (read.has(sheet)) continue
    read.add(sheet)
    if (sheet.href && new URL(sheet.href).origin !== location.origin) continue
    rewrite(sheet.cssRules, '', true)
  }
}

const matches = (element: Element, selector: string) => {
  try {
    return element.matches(selector)
  } catch {
    return false
  }
}

export function statesShownBy(element: Element): readonly ForcedState[] {
  readSheets()
  const inside = [element, ...element.querySelectorAll('*')]
  return FORCED_STATES.filter((state) =>
    [...painted[state]].some((selector) => inside.some((each) => matches(each, selector))),
  )
}
