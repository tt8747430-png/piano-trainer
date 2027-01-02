import type { LocalText } from '@piano/ui/lib'
import { contentOfKind, perContentRevision } from '@/shared/api/content'
import { inContentOrder } from '@/shared/lib'
import {
  bassLine,
  DRUM_VOICES,
  drumSteps,
  type DrumGrid,
  type SheetMeter,
  type StyleParts,
  type Variation,
} from '@piano/music/arrangement'
import type { BassSound } from '@piano/music'
import type { DrumKit } from '@/shared/lib/schedule'
import type { BookPattern } from './book'
import { hasFigures } from './figure-book'
import { figurePattern } from './figure-pattern'
import {
  parseStyle,
  type DrumGridEntry,
  type StyleEntry,
  type StyleVariationEntry,
} from './style-schema'
import { groupsOf } from '@/entities/group/@x/pattern'
import { PATTERN_FAMILY, type StyleFamily } from './style-types'

export interface Style {
  readonly id: string
  readonly family: StyleFamily
  readonly name: LocalText
  readonly tempo: number
  readonly meter: SheetMeter
  readonly swing: boolean
  readonly bass: BassSound
  readonly kit: DrumKit
  readonly variations: readonly StyleParts[]
  readonly hasBass: boolean
  readonly hasDrums: boolean
  readonly shelf?: string
}

const grid = (written: DrumGridEntry | undefined): DrumGrid | null => {
  if (!written) return null
  const voices = DRUM_VOICES.flatMap((voice) => {
    const steps = written[voice]
    return steps === undefined ? [] : [[voice, drumSteps(steps)] as const]
  })
  return Object.fromEntries(voices)
}

function parts(id: string, written: StyleVariationEntry): StyleParts {
  const fillBass = written.fill?.bass
  const fillDrums = grid(written.fill?.drums)
  return {
    piano: figurePattern(`${id}:${written.rh}:${written.lh}`, written.rh, written.lh),
    bass: written.bass === undefined ? null : bassLine(written.bass),
    drums: grid(written.drums),
    ...(fillBass || fillDrums
      ? {
          fill: {
            ...(fillBass ? { bass: bassLine(fillBass) } : {}),
            ...(fillDrums ? { drums: fillDrums } : {}),
          },
        }
      : {}),
    ...(written.crash ? { crash: true } : {}),
  }
}

const readStyle = (written: StyleEntry): Style => {
  const variations = written.variations.map((variation) => parts(written.id, variation))
  return {
    id: written.id,
    family: written.family,
    name: written.name,
    tempo: written.tempo,
    meter: written.meter ?? '4/4',
    swing: written.swing === true,
    bass: written.bass ?? 'bassElectric',
    kit: written.kit ?? 'sticks',
    variations,
    hasBass: variations.some((each) => each.bass !== null),
    hasDrums: variations.some((each) => each.drums !== null),
  }
}

const builtInStyles = perContentRevision((): readonly Style[] =>
  inContentOrder(contentOfKind('style', parseStyle))
    .filter(({ variations }) => variations.every(hasFigures))
    .map(readStyle),
)

const patternStyle = (pattern: BookPattern): Style => ({
  id: `pattern:${pattern.id}`,
  family: PATTERN_FAMILY,
  name: pattern.name,
  tempo: 90,
  meter: '4/4',
  swing: false,
  bass: 'bassElectric',
  kit: 'sticks',
  variations: [{ piano: pattern.pattern, bass: null, drums: null }],
  hasBass: false,
  hasDrums: false,
  shelf: pattern.group,
})

export function defaultStyleId(): string {
  const [first] = builtInStyles()
  if (!first) throw new Error('defaultStyleId: no style')
  return first.id
}

export interface StyleBook {
  readonly styles: readonly Style[]
  get(id: string): Style
  readonly families: readonly {
    readonly family: StyleFamily
    readonly name: LocalText
    readonly styles: readonly Style[]
  }[]
}

export function styleBook(patterns: readonly BookPattern[]): StyleBook {
  const builtIn = builtInStyles()
  const styles = [...builtIn, ...patterns.map(patternStyle)]
  const byId = new Map(styles.map((style) => [style.id, style]))
  const [fallback] = builtIn
  if (!fallback) throw new Error('styleBook: no style')
  return {
    styles,
    get: (id) => byId.get(id) ?? fallback,
    families: groupsOf('style-family')
      .map(({ key: family, name }) => ({
        family,
        name,
        styles: styles.filter((style) => style.family === family),
      }))
      .filter((group) => group.styles.length > 0),
  }
}

export const styleVariations = (style: Style): readonly Variation[] =>
  ([1, 2, 3, 4] as const).slice(0, style.variations.length)

export const variationParts = (style: Style, variation: Variation): StyleParts => {
  const chosen =
    style.variations[Math.min(variation, style.variations.length) - 1] ?? style.variations[0]
  if (!chosen) throw new Error(`variationParts: ${style.id} has no variation`)
  return chosen
}
