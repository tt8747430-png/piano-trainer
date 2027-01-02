export const TAG_MAX = 24

export const tagOf = (text: string): string | null =>
  text.trim().replace(/\s+/g, ' ').slice(0, TAG_MAX).trim() || null

export const hasTag = (tags: readonly string[], tag: string): boolean =>
  tags.some((each) => each.toLocaleLowerCase() === tag.toLocaleLowerCase())

export function tagsOf(values: readonly unknown[], most: number): string[] {
  const kept: string[] = []
  for (const value of values) {
    const tag = typeof value === 'string' ? tagOf(value) : null
    if (tag !== null && !hasTag(kept, tag)) kept.push(tag)
  }
  return kept.slice(0, most)
}
