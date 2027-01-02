import { OCTAVE } from './octave'
import type { FoundChord } from './chord-finder'
import { noteName } from './note'
import { pitchClass, type Midi } from './pitch'
import {
  VOICINGS,
  voiceChord,
  voicingBar,
  voicingRecipe,
  type Voicing,
  type VoicingRecipe,
} from './voicing'

const CLOSE_FOUR = 4
export type VoicingKind = Voicing | 'open'

export const lowestFirst = (keys: Iterable<Midi>): Midi[] =>
  [...new Set(keys)].sort((a, b) => a - b)
const steps = (sorted: readonly number[]): number[] =>
  sorted.slice(1).map((key, i) => key - (sorted[i] ?? key))
const within = (sorted: readonly number[]) => (sorted.at(-1) ?? 0) - (sorted[0] ?? 0) < OCTAVE

function stackFits(gaps: readonly number[], recipe: VoicingRecipe): boolean {
  const own = steps(recipe.steps)
  const [even] = own
  if (even !== undefined && own.every((gap) => gap === even))
    return gaps.every((gap) => gap === even)
  return gaps.length === own.length && gaps.every((gap, i) => gap === own[i])
}

function holdsTones(sorted: readonly number[], found: FoundChord, recipe: VoicingRecipe): boolean {
  if (sorted.length !== recipe.tones.length || found.bass) return false
  const roles = sorted.map(
    (key) => found.chord.tones.find((tone) => tone.pitchClass === pitchClass(key))?.role,
  )
  return roles[0] === recipe.tones[0] && recipe.tones.every((role) => roles.includes(role))
}

function undoesDrop(sorted: readonly number[], recipe: VoicingRecipe): boolean {
  if (sorted.length !== CLOSE_FOUR) return false
  const fromTop = recipe.drop.toSorted((a, b) => b - a)
  const raised = sorted.slice(0, fromTop.length).map((key) => key + OCTAVE)
  const close = [...sorted.slice(fromTop.length), ...raised].toSorted((a, b) => a - b)
  return (
    within(close) &&
    raised.every((key, i) => close.indexOf(key) === close.length - (fromTop[i] ?? 0))
  )
}

function overRoot(
  sorted: readonly Midi[],
  found: FoundChord,
  voicing: Voicing,
  recipe: VoicingRecipe,
): boolean {
  if (recipe.build !== 'rootless' || recipe.bass === undefined || found.bass) return false
  const { tones } = found.chord
  const [bass, ...upper] = sorted
  if (bass === undefined || pitchClass(bass) !== tones[0]?.pitchClass) return false
  if (voicingBar(tones, voicing)) return false
  const built = voiceChord(tones, voicing, 0).rh.map((placed) => placed.midi)
  return (
    built.length === upper.length &&
    built.every((key, i) => (upper[i] ?? key) - (upper[0] ?? key) === key - (built[0] ?? key))
  )
}

const withoutForeignBass = (sorted: readonly Midi[], found?: FoundChord): readonly Midi[] => {
  const [low] = sorted
  const foreign =
    low !== undefined &&
    found?.bass !== undefined &&
    !found.chord.tones.some((tone) => tone.pitchClass === pitchClass(low))
  return foreign ? sorted.slice(1) : sorted
}

const RECIPES = VOICINGS.map((voicing) => [voicing, voicingRecipe(voicing)] as const)

export function voicingKind(keys: readonly Midi[], found?: FoundChord): VoicingKind | undefined {
  const sorted = lowestFirst(keys)
  if (sorted.length < 3) return undefined
  const gaps = steps(sorted)
  const [stack] =
    RECIPES.find(([, recipe]) => recipe.build === 'stack' && stackFits(gaps, recipe)) ?? []
  if (stack) return stack
  if (new Set(sorted.map((key) => pitchClass(key))).size !== sorted.length) return undefined
  const own = withoutForeignBass(sorted, found)
  const [kind] =
    (found
      ? RECIPES.find(([voicing, recipe]) => overRoot(sorted, found, voicing, recipe))
      : undefined) ??
    (found
      ? RECIPES.find(
          ([, recipe]) => recipe.build === 'chordTones' && holdsTones(sorted, found, recipe),
        )
      : undefined) ??
    RECIPES.find(
      ([, recipe]) =>
        recipe.borrow.length === 0 && recipe.build === 'dropped' && undoesDrop(own, recipe),
    ) ??
    []
  return kind ?? (within(own) ? 'close' : 'open')
}

export function alteredSymbol(found: FoundChord): string | undefined {
  const { parts, chord } = found
  if (parts.size !== 7 || parts.seventh !== 'minor') return undefined
  if (parts.triad !== 'maj' && parts.triad !== 'aug') return undefined
  const altered = parts.alterations.length + (parts.triad === 'aug' ? 1 : 0)
  return altered >= 2 ? `${noteName(chord.root)}7alt` : undefined
}
