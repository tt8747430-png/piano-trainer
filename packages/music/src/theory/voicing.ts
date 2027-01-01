import { OCTAVE } from './octave'
import recipeRows from './data/voicings.json'
import { INTERVALS, isIntervalName, type IntervalName } from './interval'
import { MIDDLE_C } from './keyboard'
import { closeFrom, placeChord, type PlacedChord, type PlacedTone } from './place'
import { keyFrom, midi, pitchClass, type Midi } from './pitch'
import type { InBothLanguages, Language } from './language'
import { scaleIntervals, spellScale, type ScaleKind } from './scale'
import { CHORD_ROLES, toneAbove, type ChordRole, type Tone } from './tone'

const BUILDS = ['close', 'dropped', 'doubled', 'chordTones', 'rootless', 'stack'] as const
type Build = (typeof BUILDS)[number]

const NEEDS = [
  'fourNotes',
  'upToFourNotes',
  'third',
  'seventh',
  'sixth',
  'dorian',
  'quartal',
] as const
type Need = (typeof NEEDS)[number]

type VoicingBar =
  'fourNotes' | 'upToFourNotes' | 'noThird' | 'noSeventh' | 'notSixth' | 'notDorian' | 'notQuartal'

interface Stack {
  readonly major: readonly IntervalName[]
  readonly minor: readonly IntervalName[]
}

interface BorrowedFrom {
  readonly major: ScaleKind
  readonly minor: ScaleKind
}

export interface VoicingRecipe {
  readonly build: Build
  readonly needs: readonly Need[]
  readonly takesInversion: boolean
  readonly drop: readonly number[]
  readonly borrow: readonly number[]
  readonly scale?: BorrowedFrom
  readonly tones: readonly ChordRole[]
  readonly startsOn: ChordRole
  readonly dominantStartsOn: ChordRole
  readonly stack: Stack
  readonly steps: readonly number[]
  readonly leftHand: number
  readonly bass?: Midi
  readonly lowest: Midi
}

export type Voicing = Exclude<keyof typeof recipeRows, '$comment'>

const isWrittenVoicing = (key: string): key is Voicing => key !== '$comment' && key in recipeRows

const fail = (voicing: string, what: string): never => {
  throw new Error(`voicings.json: ${voicing} ${what}`)
}

const oneOf = <Value extends string>(
  values: readonly Value[],
  value: unknown,
  voicing: string,
): Value =>
  values.find((each) => each === value) ?? fail(voicing, `has no ${String(value)} among ${values}`)

const intervalNames = (names: unknown, voicing: string): IntervalName[] =>
  (Array.isArray(names) ? names : []).map((name) =>
    typeof name === 'string' && isIntervalName(name)
      ? name
      : fail(voicing, `has no interval ${String(name)}`),
  )

function scaleNamed(name: unknown, voicing: string): ScaleKind {
  if (typeof name !== 'string') return fail(voicing, 'names no scale to borrow from')
  scaleIntervals(name)
  return name
}

function readScale(value: unknown, voicing: string): { scale?: BorrowedFrom } {
  if (typeof value !== 'object' || value === null) return {}
  const written: Readonly<Record<string, unknown>> = Object.fromEntries(Object.entries(value))
  return {
    scale: {
      major: scaleNamed(written['major'], voicing),
      minor: scaleNamed(written['minor'], voicing),
    },
  }
}

function readRecipe(voicing: string, row: Record<string, unknown>): VoicingRecipe {
  const list = (key: string): readonly unknown[] => {
    const value = row[key]
    return Array.isArray(value) ? value : []
  }
  const number = (key: string, otherwise: number): number => {
    const value = row[key]
    return typeof value === 'number' ? value : otherwise
  }
  const voices = (key: string): number[] =>
    list(key).map((voice) =>
      typeof voice === 'number' && voice >= 1 && voice <= 4
        ? voice
        : fail(voicing, `has no voice to ${key}`),
    )
  const borrow = voices('borrow')
  const scale = readScale(row['scale'], voicing)
  if (borrow.length > 0 && !scale.scale) fail(voicing, 'borrows from no scale')
  const startsOn = oneOf(CHORD_ROLES, row['startsOn'] ?? 'root', voicing)
  const written = row['intervals']
  const intervals: Readonly<Record<string, unknown>> =
    typeof written === 'object' && written !== null
      ? Object.fromEntries(Object.entries(written))
      : {}
  const any = intervals['any'] === undefined ? undefined : intervalNames(intervals['any'], voicing)
  const bass = row['bass']
  return {
    build: oneOf(BUILDS, row['build'], voicing),
    needs: list('needs').map((need) => oneOf(NEEDS, need, voicing)),
    takesInversion: row['takesInversion'] === true,
    drop: voices('drop'),
    borrow,
    ...scale,
    tones: list('tones').map((role) => oneOf(CHORD_ROLES, role, voicing)),
    startsOn,
    dominantStartsOn: oneOf(CHORD_ROLES, row['dominantStartsOn'] ?? startsOn, voicing),
    stack: {
      major: any ?? intervalNames(intervals['major'], voicing),
      minor: any ?? intervalNames(intervals['minor'], voicing),
    },
    steps: list('steps').map((step) => (typeof step === 'number' ? step : fail(voicing, 'steps'))),
    leftHand: number('leftHand', 0),
    ...(typeof bass === 'number' ? { bass: midi(bass) } : {}),
    lowest: midi(number('lowest', MIDDLE_C)),
  }
}

const RECIPES: ReadonlyMap<Voicing, VoicingRecipe> = new Map(
  Object.entries(recipeRows).flatMap(([voicing, row]) =>
    isWrittenVoicing(voicing) && typeof row === 'object'
      ? [[voicing, readRecipe(voicing, row)] as const]
      : [],
  ),
)

export type VoicingForm = 'name' | 'inText'

export const voicingName = (
  voicing: Voicing,
  language: Language,
  form: VoicingForm = 'name',
): string => {
  const written: InBothLanguages = recipeRows[voicing][form]
  return written[language]
}

export const VOICINGS: readonly Voicing[] = [...RECIPES.keys()]

export const isVoicing = (value: unknown): value is Voicing =>
  VOICINGS.some((voicing) => voicing === value)

export function voicingRecipe(voicing: Voicing): VoicingRecipe {
  return RECIPES.get(voicing) ?? fail(voicing, 'is not written')
}

export const voicingTakesInversion = (voicing: Voicing): boolean =>
  voicingRecipe(voicing).takesInversion

const FOUR = 4
const MAJOR_SECOND = INTERVALS.M2.semitones
const MAJOR_THIRD = INTERVALS.M3.semitones
const MAJOR_SIXTH = INTERVALS.M6.semitones
const MINOR_SEVENTH = INTERVALS.m7.semitones
const PERFECT_FIFTH = INTERVALS.P5.semitones
const DORIAN: ReadonlySet<number> = new Set(scaleIntervals('dorian').map((each) => each.semitones))

const withRole = (tones: readonly Tone[], role: ChordRole) =>
  tones.find((tone) => tone.role === role)

function quartalClash(tones: readonly Tone[]): boolean {
  const minor = withRole(tones, '3rd')?.semitones !== MAJOR_THIRD
  const seventh = withRole(tones, '7th')
  const fifth = withRole(tones, '5th')
  const altered = tones.some(
    (tone) =>
      (tone.role === '9th' && pitchClass(tone.semitones) !== MAJOR_SECOND) ||
      (tone.role === '13th' && pitchClass(tone.semitones) !== MAJOR_SIXTH),
  )
  return (
    altered ||
    (minor && seventh === undefined && withRole(tones, '13th') !== undefined) ||
    (fifth !== undefined && fifth.semitones !== PERFECT_FIFTH) ||
    (minor && seventh !== undefined && seventh.semitones !== MINOR_SEVENTH)
  )
}

function fitsDorian(tones: readonly Tone[]): boolean {
  const above = tones.map((tone) => pitchClass(tone.semitones))
  return (
    above.every((each) => DORIAN.has(each)) &&
    !tones.some((tone) => tone.role === '3rd' && tone.semitones === MAJOR_THIRD) &&
    above.some((each) => each === PERFECT_FIFTH)
  )
}

const isSixthChord = (tones: readonly Tone[]): boolean =>
  tones.length === FOUR &&
  withRole(tones, '3rd') !== undefined &&
  withRole(tones, '5th')?.semitones === PERFECT_FIFTH &&
  tones.some((tone) => tone.semitones === MAJOR_SIXTH && tone.role === '13th')

const NEED_BARS: Readonly<Record<Need, (tones: readonly Tone[]) => VoicingBar | undefined>> = {
  fourNotes: (tones) => (tones.length === FOUR ? undefined : 'fourNotes'),
  upToFourNotes: (tones) =>
    tones.length >= FOUR - 1 && tones.length <= FOUR ? undefined : 'upToFourNotes',
  third: (tones) => (withRole(tones, '3rd') ? undefined : 'noThird'),
  seventh: (tones) => (withRole(tones, '7th') ? undefined : 'noSeventh'),
  sixth: (tones) => (isSixthChord(tones) ? undefined : 'notSixth'),
  dorian: (tones) => (fitsDorian(tones) ? undefined : 'notDorian'),
  quartal: (tones) => (quartalClash(tones) ? 'notQuartal' : undefined),
}

export function voicingBar(tones: readonly Tone[], voicing: Voicing): VoicingBar | undefined {
  for (const need of voicingRecipe(voicing).needs) {
    const bar = NEED_BARS[need](tones)
    if (bar) return bar
  }
  return undefined
}

const closeAbove = (tones: readonly Tone[], start: Tone, lowest: number): PlacedTone[] =>
  closeFrom(tones, start, keyFrom(lowest, start.pitchClass))

const octaveDown = (placed: PlacedTone): PlacedTone => ({
  ...placed,
  midi: midi(placed.midi - OCTAVE),
})

function overBass(
  tones: readonly Tone[],
  inversion: number,
  voiced: (close: readonly PlacedTone[]) => PlacedChord,
): PlacedChord {
  const bass = tones[inversion]
  const chord = tones
    .map((start) => voiced(closeAbove(tones, start, MIDDLE_C)))
    .find(({ lh, rh }) => [...lh, ...rh][0]?.tone === bass)
  if (!bass || !chord)
    throw new RangeError(`A chord of ${tones.length} notes has no inversion ${inversion}`)
  return chord
}

function borrowed(
  close: readonly PlacedTone[],
  tones: readonly Tone[],
  recipe: VoicingRecipe,
): readonly PlacedTone[] {
  const [root] = tones
  if (!recipe.scale || !root) return close
  const major = withRole(tones, '3rd')?.semitones === MAJOR_THIRD
  const scale = spellScale(root.note, major ? recipe.scale.major : recipe.scale.minor)
  return close.map((placed, i) => {
    if (!recipe.borrow.includes(close.length - i)) return placed
    const at = scale.findIndex((tone) => tone.pitchClass === placed.tone.pitchClass)
    const tone = at < 0 ? undefined : scale[(at + 1) % scale.length]
    if (!tone) throw new RangeError('A borrowed note is a step up from a note of the scale')
    return { tone, midi: keyFrom(placed.midi, tone.pitchClass) }
  })
}

function dropped(close: readonly PlacedTone[], fromTop: readonly number[]): PlacedChord {
  const at = new Set(fromTop.map((voice) => close.length - voice))
  return {
    lh: close
      .filter((_, i) => at.has(i))
      .map(octaveDown)
      .toSorted((a, b) => a.midi - b.midi),
    rh: close.filter((_, i) => !at.has(i)),
  }
}

function rootless(tones: readonly Tone[], recipe: VoicingRecipe): PlacedTone[] {
  const [root] = tones
  const third = withRole(tones, '3rd')
  const seventh = withRole(tones, '7th')
  if (!root || !third || !seventh) throw new RangeError('A rootless voicing needs a 3rd and a 7th')
  const above = (name: IntervalName) => toneAbove(root.note, INTERVALS[name])
  const ninths = tones.filter((tone) => tone.role === '9th')
  const ninth = ninths.find((tone) => tone.degree.startsWith('♭')) ?? ninths[0] ?? above('M9')
  const fifths = tones.filter((tone) => tone.role === '5th')
  const dominant = third.semitones === MAJOR_THIRD && seventh.semitones === MINOR_SEVENTH
  const sharpEleventh = tones.find((tone) => tone.degree === '#11')
  const thirteenth = withRole(tones, '13th')
  const altered =
    fifths.find((tone) => tone.degree.startsWith('#')) ??
    fifths.find((tone) => tone.semitones !== PERFECT_FIFTH)
  const fifth =
    altered ??
    sharpEleventh ??
    thirteenth ??
    (dominant && ninth.semitones === INTERVALS.M9.semitones ? above('M13') : fifths[0]) ??
    above('P5')
  const start = dominant ? recipe.dominantStartsOn : recipe.startsOn
  return closeAbove(
    [third, fifth, seventh, ninth],
    start === '3rd' ? third : seventh,
    recipe.lowest,
  )
}

const bassUnder = (root: Tone, recipe: VoicingRecipe): PlacedTone[] =>
  recipe.bass === undefined ? [] : [{ tone: root, midi: keyFrom(recipe.bass, root.pitchClass) }]

function stacked(tones: readonly Tone[], recipe: VoicingRecipe): PlacedChord {
  const [root] = tones
  if (!root) throw new RangeError('A chord has at least its root')
  const major = withRole(tones, '3rd')?.semitones === MAJOR_THIRD
  const stack = (major ? recipe.stack.major : recipe.stack.minor).map((name) =>
    toneAbove(root.note, INTERVALS[name]),
  )
  const [start] = stack
  if (!start) throw new RangeError('A stacked voicing has at least one note')
  const lowest = keyFrom(recipe.lowest, start.pitchClass)
  const keys = stack.map((tone, i) => ({ tone, midi: midi(lowest + (recipe.steps[i] ?? 0)) }))
  return {
    lh: [...bassUnder(root, recipe), ...keys.slice(0, recipe.leftHand)],
    rh: keys.slice(recipe.leftHand),
  }
}

function chordTones(tones: readonly Tone[], recipe: VoicingRecipe): PlacedTone[] {
  const [root] = tones
  const chosen = recipe.tones.map((role) => withRole(tones, role))
  if (!root || chosen.some((tone) => tone === undefined))
    throw new RangeError(`The chord lacks one of ${recipe.tones.join(', ')}`)
  return closeAbove(
    chosen.filter((tone) => tone !== undefined),
    root,
    recipe.lowest,
  )
}

function built(tones: readonly Tone[], recipe: VoicingRecipe, inversion: number): PlacedChord {
  switch (recipe.build) {
    case 'close':
      return placeChord(tones, { inversion, bothHands: false })
    case 'dropped':
      return overBass(tones, inversion, (close) =>
        dropped(borrowed(close, tones, recipe), recipe.drop),
      )
    case 'doubled':
      return overBass(tones, inversion, (close) => ({
        lh: close.slice(-1).map(octaveDown),
        rh: close,
      }))
    case 'chordTones':
      return { lh: chordTones(tones, recipe), rh: [] }
    case 'rootless': {
      const [root] = tones
      const upper = rootless(tones, recipe)
      return root && recipe.bass !== undefined
        ? { lh: bassUnder(root, recipe), rh: upper }
        : { lh: upper, rh: [] }
    }
    case 'stack':
      return stacked(tones, recipe)
  }
}

export function voiceChord(
  tones: readonly Tone[],
  voicing: Voicing,
  inversion: number,
): PlacedChord {
  const bar = voicingBar(tones, voicing)
  if (bar) throw new RangeError(`${voicing} cannot voice this chord: ${bar}`)
  return built(tones, voicingRecipe(voicing), inversion)
}
