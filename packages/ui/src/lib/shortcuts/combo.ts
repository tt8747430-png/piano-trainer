export interface KeyPress {
  readonly code: string
  readonly key: string
  readonly metaKey: boolean
  readonly ctrlKey: boolean
  readonly shiftKey: boolean
  readonly altKey: boolean
}

export type Combo = (
  { readonly code: string; readonly key?: string } | { readonly key: string }
) & {
  readonly mod?: boolean
  readonly alt?: boolean
  readonly shift?: boolean
}

export const QUICK_SEARCH: Combo = { code: 'Slash', key: '/' }

const isCharacter = (key: string) => key.length === 1 && key !== ' '

export const modHeld = (press: KeyPress, mac: boolean): boolean =>
  mac ? press.metaKey : press.ctrlKey

export function matches(press: KeyPress, combo: Combo, mac: boolean): boolean {
  const mod = modHeld(press, mac)
  const other = mac ? press.ctrlKey : press.metaKey
  if (other || mod !== (combo.mod ?? false) || press.altKey !== (combo.alt ?? false)) return false
  if ('code' in combo && press.code === combo.code && press.shiftKey === (combo.shift ?? false))
    return true
  if (combo.key === undefined || press.key !== combo.key) return false
  return isCharacter(combo.key) || press.shiftKey === (combo.shift ?? false)
}

const PRINTED: Readonly<Record<string, string>> = {
  ' ': 'Space',
  ArrowLeft: '←',
  ArrowRight: '→',
  ArrowUp: '↑',
  ArrowDown: '↓',
  Escape: 'Esc',
}

const PRINTED_CODES: Readonly<Record<string, string>> = {
  Backquote: '`',
  Backslash: '\\',
  BracketLeft: '[',
  BracketRight: ']',
  Comma: ',',
  Equal: '=',
  Insert: 'Ins',
  Minus: '−',
  Period: '.',
  Quote: '’',
  Semicolon: ';',
  Slash: '/',
}

export const capOf = (code: string): string =>
  PRINTED_CODES[code] ??
  PRINTED[code] ??
  code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ')

export const modifierCaps = (mac: boolean) =>
  mac ? { mod: '⌘', alt: '⌥', shift: '⇧' } : { mod: 'Ctrl', alt: 'Alt', shift: 'Shift' }

export function comboKeys(combo: Combo, mac: boolean): readonly string[] {
  const caps = modifierCaps(mac)
  return [
    ...(combo.mod ? [caps.mod] : []),
    ...(combo.alt ? [caps.alt] : []),
    ...(combo.shift ? [caps.shift] : []),
    'code' in combo ? capOf(combo.code) : (PRINTED[combo.key] ?? combo.key),
  ]
}

export const keysSaid = (keys: readonly string[], mac: boolean): string => keys.join(mac ? '' : '+')

export const tipWithKeys = (label: string, keys: readonly string[], mac: boolean): string =>
  `${label} · ${keysSaid(keys, mac)}`

export const keyHint = (label: string, combo: Combo, mac = false): string =>
  tipWithKeys(label, comboKeys(combo, mac), mac)
