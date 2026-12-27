const PARTS = /^([A-G][♭♯]?m?(?!aj))([^/]*)(\/.+)?$/
const NUMERAL_PARTS = /^([♭♯]?(?:VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i))([^/]*)(\/.+)?$/

export const partsOf = (text: string) => PARTS.exec(text) ?? NUMERAL_PARTS.exec(text)

export function symbolLetters(text: string): { readonly line: number; readonly raised: number } {
  const parts = partsOf(text)
  if (!parts) return { line: text.length, raised: 0 }
  const [, root = '', raised = '', bass = ''] = parts
  return { line: root.length + bass.length, raised: raised.length }
}
