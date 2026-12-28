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
const LOWEST_TOP = 26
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
      y: Math.max(LOWEST_TOP, y * height - APART),
      w: Math.max(LEAST, tag.text.length * PER_LETTER + PADDING),
    }
  })
  const across = placed.toSorted((a, b) => a.x - b.x)
  for (let i = 1; i < across.length; i += 1) {
    const left = across[i - 1]
    const right = across[i]
    if (!left || !right) continue
    const need = (left.w + right.w) / 2 + APART - (right.x - left.x)
    if (need <= 0) continue
    left.x -= need / 2
    right.x += need / 2
  }
  for (const { element, x, y, w } of placed) {
    element.style.left = `${x.toFixed(1)}px`
    element.style.top = `${y.toFixed(1)}px`
    element.style.visibility = x - w / 2 < EDGE || x + w / 2 > width - EDGE ? 'hidden' : 'visible'
  }
}
