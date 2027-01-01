import type { Midi } from '@piano/music'

interface Hand {
  readonly down: ReadonlySet<Midi>
  readonly shown: readonly Midi[]
}

export const EMPTY_HAND: Hand = { down: new Set(), shown: [] }

export function handAfter(
  { down, shown }: Hand,
  { midi, on }: { readonly midi: Midi; readonly on: boolean },
): Hand {
  if (on) {
    const now = new Set([...down, midi])
    return { down: now, shown: [...now] }
  }
  const left = new Set([...down].filter((key) => key !== midi))
  return left.size > 0 ? { down: left, shown } : EMPTY_HAND
}
