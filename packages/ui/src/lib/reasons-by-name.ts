const inSentence = (text: string): string =>
  /^\p{Lu}\p{Ll}/u.test(text) ? text.charAt(0).toLowerCase() + text.slice(1) : text

export function reasonsByName(
  options: readonly { readonly label: string; readonly reason?: string | undefined }[],
): string | undefined {
  const named = new Map<string, string[]>()
  for (const { label, reason } of options)
    if (reason !== undefined) named.set(reason, [...(named.get(reason) ?? []), label])
  if (named.size === 0) return undefined
  return [...named]
    .map(([reason, labels]) => `${labels.join(', ')}: ${inSentence(reason)}`)
    .join('\n')
}
