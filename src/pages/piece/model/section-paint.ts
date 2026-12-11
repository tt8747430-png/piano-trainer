import type { Paint } from '@/shared/ui'

const PARTS: readonly (readonly [Paint, readonly string[]])[] = [
  ['sand', ['intro', 'outro', 'ending', 'coda', 'вступлени', 'окончани', 'концовк', 'кода']],
  ['sky', ['verse', 'куплет']],
  ['grass', ['chorus', 'refrain', 'припев', 'рефрен']],
  ['lilac', ['bridge', 'бридж', 'связк']],
]

const WORDS = PARTS.map(
  ([paint, words]) =>
    [paint, new RegExp(`(?<![\\p{L}\\p{N}])(?:${words.join('|')})`, 'iu')] as const,
)

export function sectionPaint(name: string): Paint {
  let found: { paint: Paint; at: number } | null = null
  for (const [paint, words] of WORDS) {
    const at = words.exec(name)?.index
    if (at !== undefined && (found === null || at < found.at)) found = { paint, at }
  }
  return found?.paint ?? 'yellow'
}
