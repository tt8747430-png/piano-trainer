import { lowestFirst, type Midi } from '@piano/music'

interface Strike {
  readonly key: Midi
  readonly at: number
  readonly liftedAt?: number
}

interface KeysPlaying {
  readonly before: readonly Strike[]
  readonly chord: readonly Strike[]
  readonly struckAt: number
}

interface KeyMoved {
  readonly midi: Midi
  readonly on: boolean
  readonly time: number
}

interface ChordsAfter {
  readonly playing: KeysPlaying
  readonly chord?: readonly Midi[]
}

export const NO_KEYS: KeysPlaying = { before: [], chord: [], struckAt: 0 }

const SLIP_MS = 150
const OVERLAP_MS = 250

const isHeld = ({ liftedAt }: Strike) => liftedAt === undefined

const slipped = ({ at, liftedAt }: Strike) => liftedAt !== undefined && liftedAt - at < SLIP_MS

const keysOf = (strikes: readonly Strike[]) => lowestFirst(new Set(strikes.map(({ key }) => key)))

const lifted = (strikes: readonly Strike[], key: Midi, time: number): readonly Strike[] =>
  strikes.map((strike) =>
    strike.key === key && isHeld(strike) ? { ...strike, liftedAt: time } : strike,
  )

function afterStrike({ before, chord, struckAt }: KeysPlaying, strike: Strike): ChordsAfter {
  if (chord.length === 0 || strike.at - struckAt < OVERLAP_MS) {
    const meant = chord.filter((each) => !slipped(each))
    return { playing: { before, chord: [...meant, strike], struckAt: strike.at } }
  }
  const sofar = [...before, ...chord]
  return sofar.every(isHeld)
    ? { playing: { before: sofar, chord: [strike], struckAt: strike.at } }
    : {
        playing: { before: [], chord: [...sofar.filter(isHeld), strike], struckAt: strike.at },
        chord: keysOf(sofar),
      }
}

function afterLift(playing: KeysPlaying, key: Midi, time: number): ChordsAfter {
  const before = lifted(playing.before, key, time)
  const chord = lifted(playing.chord, key, time)
  const { struckAt } = playing
  const overlapped = time - struckAt < OVERLAP_MS
  if (overlapped && before.some((strike) => !isHeld(strike)))
    return {
      playing: { before: [], chord: [...before.filter(isHeld), ...chord], struckAt },
      chord: keysOf(before),
    }
  const meant = overlapped
    ? chord.filter((strike) => isHeld(strike) || struckAt - strike.at < OVERLAP_MS)
    : chord
  const all = [...before, ...meant]
  return all.some(isHeld)
    ? { playing: { before, chord: meant, struckAt } }
    : { playing: NO_KEYS, ...(all.length > 0 ? { chord: keysOf(all) } : {}) }
}

export const chordsAfter = (playing: KeysPlaying, { midi, on, time }: KeyMoved): ChordsAfter =>
  on ? afterStrike(playing, { key: midi, at: time }) : afterLift(playing, midi, time)
