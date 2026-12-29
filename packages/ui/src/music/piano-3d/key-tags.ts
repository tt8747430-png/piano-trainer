import type { Midi } from '@piano/music'
import type { PianoKey } from '../piano-keyboard/use-piano-keys'
import { isRinged } from '../piano-keyboard/key-look'
import { inkOn, KEY_PAINT, KEY_RING } from '../piano-keyboard/key-paint'

export interface KeyTag {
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
const WHITE = 'var(--key-white)'

export const keyTags = (keys: readonly PianoKey[], focused: Midi | null): readonly KeyTag[] =>
  keys.flatMap(({ geometry, look, name }) => {
    const key = geometry.midi
    const written = look.label?.kind === 'mark' ? look.label.text : undefined
    const said = look.finger ? String(look.finger.number) : written
    const text = look.letter ?? said ?? (key === focused ? name : undefined)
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
          : KEY_PAINT[look.fill].down,
      ink: plain ? 'var(--ink)' : inkOn(look.fill, true),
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

export function tagBottoms(
  tags: readonly { readonly y: number; readonly raised: boolean }[],
): readonly number[] {
  const least = tags.some(({ raised }) => raised) ? HIGHEST + ROW : HIGHEST
  return tags.map(({ y, raised }) => Math.max(least, y) - (raised ? ROW : 0))
}

export function placeTags(layer: HTMLElement, tags: readonly KeyTag[], place: KeyPlace) {
  const width = layer.clientWidth
  const height = layer.clientHeight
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
  const arranged = arrangeTags(placed)
  const bottoms = tagBottoms(
    placed.map(({ y }, at) => ({ y, raised: arranged[at]?.raised ?? false })),
  )
  placed.forEach(({ element, w }, at) => {
    const x = arranged[at]?.x ?? 0
    element.style.left = `${x.toFixed(1)}px`
    element.style.top = `${(bottoms[at] ?? 0).toFixed(1)}px`
    element.style.visibility = x - w / 2 < EDGE || x + w / 2 > width - EDGE ? 'hidden' : 'visible'
  })
}
