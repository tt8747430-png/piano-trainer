export type CodeKind = 'tag' | 'text' | 'word' | 'plain'

const PART =
  /(?<tag><\/?(?:[A-Za-z]\w*)?|\/>|(?<!=)>)|(?<text>"[^"]*"|'[^']*')|(?<word>^(?:import|const)\b|\bfrom(?= '))/gm

export function codeParts(
  code: string,
): readonly { readonly kind: CodeKind; readonly text: string }[] {
  const parts: { kind: CodeKind; text: string }[] = []
  let end = 0
  for (const found of code.matchAll(PART)) {
    if (found.index > end) parts.push({ kind: 'plain', text: code.slice(end, found.index) })
    const kind = found.groups?.tag ? 'tag' : found.groups?.text ? 'text' : 'word'
    parts.push({ kind, text: found[0] })
    end = found.index + found[0].length
  }
  if (end < code.length) parts.push({ kind: 'plain', text: code.slice(end) })
  return parts
}
