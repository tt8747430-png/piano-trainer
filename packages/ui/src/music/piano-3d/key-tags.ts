import type { Midi } from '@piano/music'
import type { PianoKey } from '../piano-keyboard/use-piano-keys'
import { isRinged, RIGHT_MARK } from '../piano-keyboard/key-look'
import { inkOn, KEY_PAINT, KEY_RING } from '../piano-keyboard/key-paint'

interface KeyTag {
  readonly key: Midi
  readonly black: boolean
  readonly text: string
  readonly paint: string
  readonly ink: string
  readonly ring: string
  readonly faint: boolean
  readonly focused: boolean
}

export type KeyPlace = (key: Midi, black: boolean) => readonly [number, number]

const LEAST = 22
const PER_LETTER = 8
const PADDING = 10
const APART = 3
const EDGE = 4
const HIGHEST = 26
const ROW = 21
const LETTERS_PX = 12
const TEXT_PX = 16
const WHITE = 'var(--key-white)'

export const keyTags = (keys: readonly PianoKey[], focused: Midi | null): readonly KeyTag[] =>
  keys.flatMap(({ geometry, look, name }) => {
    const key = geometry.midi
    const written = look.label?.kind === 'mark' ? look.label.text : undefined
    const said = look.finger ? String(look.finger.number) : written
    const named = said ?? (key === focused ? name : undefined)
    const ticked = look.fill === 'right' ? [RIGHT_MARK, named].filter(Boolean).join(' ') : named
    const text = look.letter ?? ticked
    if (text === undefined) return []
    const plain = look.letter !== undefined || look.fill === 'white' || look.fill === 'black'
    return {
      key,
      black: geometry.black,
      text,
      paint: look.finger
        ? `var(--hand-${look.finger.hand})`
        : plain
          ? WHITE
          : KEY_PAINT[look.fill][look.down ? 'down' : 'own'],
      ink: plain ? 'var(--ink)' : inkOn(look.fill, look.down),
      ring: isRinged(look) ? KEY_RING : 'var(--ink)',
      faint: look.state === 'before',
      focused: key === focused,
    }
  })

interface TagSpan {
  readonly x: number
  readonly w: number
}

export function arrangeTags(
  spans: readonly TagSpan[],
): readonly { readonly x: number; readonly raised: boolean }[] {
  const ends = { lower: -Infinity, upper: -Infinity }
  const placed = new Map<TagSpan, { x: number; raised: boolean }>()
  for (const span of spans.toSorted((a, b) => a.x - b.x)) {
    const start = span.x - span.w / 2
    const raised = start < ends.lower && ends.upper < ends.lower
    const row = raised ? 'upper' : 'lower'
    const x = Math.max(start, ends[row]) + span.w / 2
    ends[row] = x + span.w / 2 + APART
    placed.set(span, { x, raised })
  }
  return spans.map((span) => placed.get(span) ?? { x: span.x, raised: false })
}

const grown = (spans: readonly TagSpan[], scale: number): readonly TagSpan[] =>
  spans.map(({ x, w }) => ({ x, w: w * scale }))

export function tagScale(spans: readonly TagSpan[], largest: number): number {
  const placed = arrangeTags(grown(spans, largest))
  return spans.every(({ x }, at) => placed[at]?.x === x) ? largest : 1
}

export function tagBottoms(
  tags: readonly { readonly y: number; readonly raised: boolean }[],
  scale = 1,
): readonly number[] {
  const least = tags.some(({ raised }) => raised) ? HIGHEST + ROW : HIGHEST
  return tags.map(({ y, raised }) => Math.max(least * scale, y) - (raised ? ROW * scale : 0))
}

interface TagRoom {
  readonly width: number
  readonly height: number
  readonly textPx: number
}

export function placeTags(
  layer: HTMLElement,
  { width, height, textPx }: TagRoom,
  tags: readonly KeyTag[],
  place: KeyPlace,
) {
  if (tags.length === 0) return
  const placed = tags.flatMap((tag, at) => {
    const element = layer.children[at]
    if (!(element instanceof HTMLElement)) return []
    const [x, y] = place(tag.key, tag.black)
    return {
      element,
      x: x * width,
      y: y * height - APART,
      w: Math.max(LEAST, tag.text.length * PER_LETTER + PADDING),
    }
  })
  const scale = tagScale(placed, textPx / TEXT_PX)
  const spans = grown(placed, scale)
  const arranged = arrangeTags(spans)
  const bottoms = tagBottoms(
    placed.map(({ y }, at) => ({ y, raised: arranged[at]?.raised ?? false })),
    scale,
  )
  layer.style.fontSize = `${LETTERS_PX * scale}px`
  placed.forEach(({ element }, at) => {
    const w = spans[at]?.w ?? 0
    const x = arranged[at]?.x ?? 0
    element.style.left = `${x.toFixed(1)}px`
    element.style.top = `${(bottoms[at] ?? 0).toFixed(1)}px`
    element.style.visibility = x - w / 2 < EDGE || x + w / 2 > width - EDGE ? 'hidden' : 'visible'
  })
}
