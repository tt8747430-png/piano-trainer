export function lastWord(name: string): { readonly head: string; readonly last: string } {
  const trimmed = name.trim()
  const at = trimmed.lastIndexOf(' ')
  return at < 0
    ? { head: '', last: trimmed }
    : { head: trimmed.slice(0, at), last: trimmed.slice(at + 1) }
}
