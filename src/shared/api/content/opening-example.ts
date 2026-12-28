interface AnyBlock {
  readonly kind: string
  readonly symbols?: readonly unknown[]
}

const OPENS_WITH: readonly string[] = ['notes', 'scale', 'voicings', 'chords', 'progression']

const opens = ({ kind, symbols }: AnyBlock): boolean =>
  OPENS_WITH.includes(kind) && (symbols === undefined || symbols.length > 1)

export function openingExample<Block extends AnyBlock>(
  sections: readonly { readonly blocks: readonly Block[] }[],
): Block | undefined {
  for (const { blocks } of sections) {
    const found = blocks.find(opens)
    if (found) return found
  }
  return undefined
}
