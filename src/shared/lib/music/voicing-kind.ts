import type { FoundChord } from './chord-finder'
import { noteName } from './note'
import { pitchClass, type Midi } from './pitch'
import { VOICINGS, voicingRecipe, type Voicing, type VoicingRecipe } from './voicing'

const CLOSE_FOUR = 4
export type VoicingKind = Voicing | 'open'

const OCTAVE = 12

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

const RECIPES = VOICINGS.map((voicing) => [voicing, voicingRecipe(voicing)] as const)

export function voicingKind(keys: readonly Midi[], found?: FoundChord): VoicingKind | undefined {
  const sorted = lowestFirst(keys)
  if (sorted.length < 3) return undefined
  if (new Set(sorted.map((key) => pitchClass(key))).size !== sorted.length) return undefined
  const gaps = steps(sorted)
  const [kind] =
    RECIPES.find(([, recipe]) => recipe.build === 'stack' && stackFits(gaps, recipe)) ??
    (found
      ? RECIPES.find(
          ([, recipe]) => recipe.build === 'chordTones' && holdsTones(sorted, found, recipe),
        )
      : undefined) ??
    RECIPES.find(([, recipe]) => recipe.build === 'dropped' && undoesDrop(sorted, recipe)) ??
    []
  return kind ?? (within(sorted) ? 'close' : 'open')
}

export function alteredSymbol(found: FoundChord): string | undefined {
  const { parts, chord } = found
  if (parts.size !== 7 || parts.seventh !== 'minor') return undefined
  if (parts.triad !== 'maj' && parts.triad !== 'aug') return undefined
  const altered = parts.alterations.length + (parts.triad === 'aug' ? 1 : 0)
  return altered >= 2 ? `${noteName(chord.root)}7alt` : undefined
}
