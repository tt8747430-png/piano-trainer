interface Entry {
  readonly text: string
  readonly stop: string
}

export interface TypedStops {
  readonly entries: readonly Entry[]
  readonly rest: string
}

function sameEnds(was: string, next: string): readonly [start: number, end: number] {
  const most = Math.min(was.length, next.length)
  let start = 0
  while (start < most && was[start] === next[start]) start++
  let end = 0
  while (end < most - start && was.at(-1 - end) === next.at(-1 - end)) end++
  return [start, end]
}

export function typedStops(was: string, next: string, stops: string): TypedStops | null {
  const [start, end] = sameEnds(was, next)
  const inserted = next.slice(start, next.length - end)
  const entries: Entry[] = []
  let from = 0
  for (let at = 0; at < inserted.length; at++) {
    const stop = inserted.charAt(at)
    if (!stops.includes(stop)) continue
    const typed = inserted.slice(from, at)
    const first = at === 0 ? was : `${next.slice(0, start)}${typed}${next.slice(next.length - end)}`
    entries.push({ text: entries.length === 0 ? first : typed, stop })
    from = at + 1
  }
  return entries.length === 0 ? null : { entries, rest: inserted.slice(from) }
}
