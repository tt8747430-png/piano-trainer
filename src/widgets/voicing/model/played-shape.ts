import { lowestFirst, type Midi } from '@piano/music'

export const playedShape = (kept: readonly Midi[], held: ReadonlySet<Midi>): readonly Midi[] =>
  lowestFirst(held.size > 1 ? held : new Set([...kept, ...held]))
