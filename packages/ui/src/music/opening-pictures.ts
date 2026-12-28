import { C_MAJOR } from '@piano/music'
import { notate, type Score } from '@piano/music/notation'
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

const device = keptPictures(
  import.meta.env.PROD && 'caches' in globalThis ? caches : undefined,
  import.meta.url,
)

const facts = new WeakMap<Score, Map<string, string>>()
const addresses = new Map<string, string>()
const making = new Map<string, Promise<string>>()

function factsKept(score: Score, shown: OpeningShown, aspect: number): string {
  const own = facts.get(score) ?? new Map<string, string>()
  facts.set(score, own)
  const key = `${shown} ${aspect}`
  const known = own.get(key) ?? JSON.stringify([shown, aspect, score])
  own.set(key, known)
  return known
}

export function keptOpening(score: Score, shown: OpeningShown, aspect: number): string | undefined {
  const asked = factsKept(score, shown, aspect)
  const known = addresses.get(asked)
  if (known !== undefined) return known
  const picture = device.read(asked)
  if (picture === undefined) return undefined
  const made = URL.createObjectURL(new Blob([picture], { type: 'image/svg+xml' }))
  addresses.set(asked, made)
  return made
}

const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve))

let lastDrawn: Promise<void> = Promise.resolve()

function inTurn(draw: () => Promise<void>): Promise<void> {
  const drawn = lastDrawn.then(draw)
  lastDrawn = drawn.then(nextTask, nextTask)
  return drawn
}

async function draw(score: Score, shown: OpeningShown, aspect: number): Promise<void> {
  await device.open()
  if (keptOpening(score, shown, aspect) !== undefined) return
  const { openingPicture } = await loadOpenings()
  await inTurn(async () => {
    const picture = await openingPicture(score, shown, aspect)
    void device.write(factsKept(score, shown, aspect), picture).catch(() => undefined)
  })
}

export function prepareOpening(
  score: Score,
  shown: OpeningShown = 'notes',
  aspect = 1,
): Promise<void> {
  const asked = factsKept(score, shown, aspect)
  const drawing =
    making.get(asked) ?? draw(score, shown, aspect).finally(() => making.delete(asked))
  making.set(asked, drawing)
  return drawing
}

export async function warmOpenings(): Promise<void> {
  await device.open()
  if (device.empty()) await loadOpenings()
}
