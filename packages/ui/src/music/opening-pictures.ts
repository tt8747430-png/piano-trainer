import { C_MAJOR } from '@piano/music'
import { notate, type Score } from '@piano/music/notation'
import { readyPicture } from '../lib/ready-pictures'
import { keptPictures } from './kept-pictures'
import { loadOpenings } from './score/load'
import type { OpeningShown } from './score/opening-picture'

export const EMPTY_STAFF = notate({
  key: C_MAJOR,
  meter: '4/4',
  bars: [{ startTick: 0, beats: 4 }],
  notes: [],
  chords: [],
  staves: [{ clef: 'treble' }],
  piano: false,
})

const addresses = new Map<string, string>()

function releaseAddress(asked: string): void {
  const address = addresses.get(asked)
  if (address === undefined) return
  addresses.delete(asked)
  URL.revokeObjectURL(address)
}

const device = keptPictures(
  import.meta.env.PROD && 'caches' in globalThis ? caches : undefined,
  import.meta.url,
  { onDropped: releaseAddress },
)

export type Opening = Score | (() => Score)

const facts = new WeakMap<Opening, Map<string, string>>()
const making = new WeakMap<Opening, Map<string, Promise<void>>>()

const shapeOf = (shown: OpeningShown, aspect: number) => `${shown} ${aspect}`
const isWorkedOut = (opening: Opening) => typeof opening !== 'function' || facts.has(opening)

function factsKept(opening: Opening, shown: OpeningShown, aspect: number): string {
  const own = facts.get(opening) ?? new Map<string, string>()
  const shape = shapeOf(shown, aspect)
  const known =
    own.get(shape) ??
    JSON.stringify([shown, aspect, typeof opening === 'function' ? opening() : opening])
  facts.set(opening, own.set(shape, known))
  return known
}

function pictureAt(asked: string): string | undefined {
  const picture = device.read(asked)
  if (picture === undefined) return undefined
  const known = addresses.get(asked)
  if (known !== undefined) return known
  const made = URL.createObjectURL(new Blob([picture], { type: 'image/svg+xml' }))
  addresses.set(asked, made)
  return made
}

export const keptOpening = (
  opening: Opening,
  shown: OpeningShown,
  aspect: number,
): string | undefined =>
  isWorkedOut(opening) ? pictureAt(factsKept(opening, shown, aspect)) : undefined

const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve))

function oneAtATime() {
  let last: Promise<void> = Promise.resolve()
  return <T>(work: () => T | Promise<T>): Promise<T> => {
    const done = last.then(work)
    last = done.then(nextTask, nextTask)
    return done
  }
}

const workOut = oneAtATime()
const engrave = oneAtATime()

const keep = (asked: string, picture: string) =>
  void device.write(asked, picture).catch(() => undefined)

async function draw(opening: Opening, shown: OpeningShown, aspect: number): Promise<void> {
  await device.open()
  const asked = isWorkedOut(opening)
    ? factsKept(opening, shown, aspect)
    : await workOut(() => factsKept(opening, shown, aspect))
  if (pictureAt(asked) !== undefined) return
  const ready = await readyPicture(asked)
  if (ready !== undefined) {
    keep(asked, ready)
    return
  }
  const { openingPicture } = await loadOpenings()
  await engrave(async () => {
    if (pictureAt(asked) !== undefined) return
    const score = typeof opening === 'function' ? opening() : opening
    const picture = await openingPicture(score, shown, aspect)
    keep(asked, picture)
  })
}

export function prepareOpening(
  opening: Opening,
  shown: OpeningShown = 'notes',
  aspect = 1,
): Promise<void> {
  const own = making.get(opening) ?? new Map<string, Promise<void>>()
  const shape = shapeOf(shown, aspect)
  const drawing = own.get(shape) ?? draw(opening, shown, aspect).finally(() => own.delete(shape))
  making.set(opening, own.set(shape, drawing))
  return drawing
}

export async function warmOpenings(): Promise<void> {
  await device.open()
  if (device.empty()) await readyPicture('')
}
