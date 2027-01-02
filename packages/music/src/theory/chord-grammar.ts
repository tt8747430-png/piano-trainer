import {
  ADDED_TONES,
  addedNumber,
  ALTERATIONS,
  alterationSign,
  fitParts,
  type AddedTone,
  type Alteration,
  type BuiltSize,
  type ChordParts,
  type Seventh,
  type Triad,
} from './chord-parts'

interface Said {
  minor: boolean
  diminished: boolean
  half: boolean
  augmented: boolean
  majorSeventh: boolean
  power: boolean
  noFifth: boolean
  sus?: 2 | 4
  readonly numbers: number[]
  readonly alterations: string[]
  readonly added: AddedTone[]
}

const SIGNS: readonly (readonly [string, string])[] = [
  ['♭', 'b'],
  ['♯', '#'],
  ['−', '-'],
  ['ø', 'h'],
  ['º', '°'],
]

const TRIANGLE = /[Δ∆△^](?=[\s(]*\d)/g
const TRIANGLE_ALONE = /[Δ∆△^]/g

const APART = /[\s(),]/

const NUMBERS_APART = /(?<=\d)\/(?=[\db#+-])/g

const AT_THE_ROOT: readonly (readonly [RegExp, string])[] = [
  [/^-(?=6|9|11|13)/, 'm'],
  [/^\+(?=9)/, 'aug'],
  [/^(-|min|mi|m)\/(?=[Mm]aj?\d|M)/, '$1'],
]

const ALTERED_DEGREES: ReadonlyMap<string, string> = new Map([
  ['b5', 'b5'],
  ['#5', '#5'],
  ['b9', 'b9'],
  ['#9', '#9'],
  ['#11', '#11'],
  ['#4', '#11'],
  ['b13', 'b13'],
  ['b6', 'b13'],
])

const ADDED_BY_NUMBER: ReadonlyMap<string, AddedTone> = new Map(
  ADDED_TONES.map((tone) => [addedNumber(tone), tone]),
)

const OVER_A_SEVENTH: Partial<Record<AddedTone, AddedTone>> = {
  add2: 'add9',
  add4: 'add11',
  add6: 'add13',
}

const ALTERATION_OF: ReadonlyMap<string, Alteration> = new Map(
  ALTERATIONS.map((alteration) => [alterationSign(alteration).replace('♭', 'b'), alteration]),
)

interface Word {
  readonly pattern: RegExp
  readonly say: (said: Said, match: RegExpExecArray) => boolean
}

type Mark = 'minor' | 'diminished' | 'half' | 'augmented' | 'majorSeventh' | 'power' | 'noFifth'

function marked(said: Said, mark: Mark): boolean {
  if (said[mark]) return false
  said[mark] = true
  return true
}

const flat = (sign: string) => (sign === '-' ? 'b' : sign === '+' ? '#' : sign)

const WORDS: readonly Word[] = [
  {
    pattern: /add([b#+-]?)(\d+)/y,
    say: (said, [, sign = '', number = '']) => {
      const tone = ADDED_BY_NUMBER.get(flat(sign) + number)
      if (tone) said.added.push(tone)
      return tone !== undefined
    },
  },
  {
    pattern: /sus(2 ?4|4 ?2)/y,
    say: (said) => {
      if (said.sus) return false
      said.sus = 4
      said.added.push('add2')
      return true
    },
  },
  {
    pattern: /sus([24]?)|s([24])/y,
    say: (said, [, sus = '', short = '']) => {
      const written = (sus || short) === '2' ? 2 : 4
      if (said.sus === undefined) {
        said.sus = written
        return true
      }
      if (said.sus === written || said.added.includes('add2')) return false
      said.sus = 4
      said.added.push('add2')
      return true
    },
  },
  {
    pattern: /(?:no|omit)3/y,
    say: (said) => marked(said, 'power'),
  },
  {
    pattern: /(?:no|omit)5/y,
    say: (said) => marked(said, 'noFifth'),
  },
  {
    pattern: /major|maj|Major|Maj|MAJOR|MAJ|ma(?=\d)|MA(?=\d)|M(?!I)|j(?=\d)/y,
    say: (said) => marked(said, 'majorSeventh'),
  },
  {
    pattern: /minor|min|mi|m|MINOR|MIN|MI(?=\d)/y,
    say: (said) => marked(said, 'minor'),
  },
  {
    pattern: /half-?dim(?:inished)?|hdim|h/y,
    say: (said) => marked(said, 'half'),
  },
  {
    pattern: /dim(?:inished)?|°|o/y,
    say: (said) => marked(said, 'diminished'),
  },
  {
    pattern: /aug(?:mented)?/y,
    say: (said) => marked(said, 'augmented'),
  },
  {
    pattern: /dom(?:inant)?(?=[\s(]*\d)/y,
    say: () => true,
  },
  {
    pattern: /([b#+-])(\d+)/y,
    say: (said, [, sign = '', number = '']) => {
      const degree = ALTERED_DEGREES.get(flat(sign) + number)
      if (degree) said.alterations.push(degree)
      return degree !== undefined
    },
  },
  {
    pattern: /\+/y,
    say: (said) => {
      if (said.numbers.length === 0) return marked(said, 'augmented')
      said.alterations.push('#5')
      return true
    },
  },
  {
    pattern: /-/y,
    say: (said) => marked(said, 'minor'),
  },
  {
    pattern: /69|\d+/y,
    say: (said, [number]) => {
      said.numbers.push(...(number === '69' ? [6, 9] : [Number(number)]))
      return true
    },
  },
]

const balanced = (text: string): boolean => !/[()]/.test(text.replace(/\([^()]*\)/g, ''))

function wordsOf(suffix: string): Said | null {
  const signed = SIGNS.reduce(
    (each, [sign, ascii]) => each.replaceAll(sign, ascii),
    suffix.replace(TRIANGLE, 'maj').replace(TRIANGLE_ALONE, 'maj7'),
  )
  const text = AT_THE_ROOT.reduce(
    (each, [written, word]) => each.replace(written, word),
    signed,
  ).replace(NUMBERS_APART, ' ')
  const said: Said = {
    minor: false,
    diminished: false,
    half: false,
    augmented: false,
    majorSeventh: false,
    power: false,
    noFifth: false,
    numbers: [],
    alterations: [],
    added: [],
  }
  if (!balanced(text)) return null
  let at = 0
  while (at < text.length) {
    if (APART.test(text.charAt(at))) {
      at += 1
      continue
    }
    const read = WORDS.some(({ pattern, say }) => {
      pattern.lastIndex = at
      const match = pattern.exec(text)
      if (!match || !say(said, match)) return false
      at = pattern.lastIndex
      return true
    })
    if (!read) return null
  }
  return said
}

function stackOf(size: BuiltSize, triad: Triad): readonly number[] {
  const all = [9, 11, 13].filter((each) => each <= size)
  const leavesEleventh = size === 13 && (triad === 'maj' || triad === 'sus4')
  return leavesEleventh ? all.filter((each) => each !== 11) : all
}

const SIZES_DOWN: readonly BuiltSize[] = [13, 11, 9, 7]

function sizeOf(
  first: number,
  more: readonly number[],
  triad: Triad,
): { size: BuiltSize; added: AddedTone[] } | null {
  const written = SIZES_DOWN.find((each) => each === first)
  if (!written || !more.every((each) => SIZES_DOWN.some((size) => size === each))) return null
  const tensions = new Set([...stackOf(written, triad), ...more])
  const size =
    SIZES_DOWN.find((each) => {
      const stack = stackOf(each, triad)
      return stack.length > 0 && stack.every((tension) => tensions.has(tension))
    }) ?? 7
  const stacked = new Set(stackOf(size, triad))
  const added = [...tensions]
    .filter((each) => !stacked.has(each))
    .map((each) => ADDED_BY_NUMBER.get(String(each)))
  if (added.some((each) => each === undefined || each === 'add9')) return null
  return { size, added: added.filter((each) => each !== undefined) }
}

function triadOf(said: Said, alterations: Set<string>): Triad | null {
  const marks = [said.minor, said.diminished || said.half, said.augmented, said.sus, said.power]
  if (marks.filter(Boolean).length > 1) return null
  if (said.power) return 'power'
  if (said.sus) return said.sus === 2 ? 'sus2' : 'sus4'
  if (said.diminished || said.half) return 'dim'
  if (said.augmented) return 'aug'
  if (said.minor) return alterations.delete('b5') ? 'dim' : 'min'
  return alterations.delete('#5') ? 'aug' : 'maj'
}

const sameParts = (a: ChordParts, b: ChordParts): boolean =>
  a.triad === b.triad &&
  a.size === b.size &&
  a.seventh === b.seventh &&
  a.added.join() === b.added.join() &&
  a.alterations.join() === b.alterations.join() &&
  a.noFifth === b.noFifth &&
  a.noThird === b.noThird

const sixthAsThirteenth = (numbers: readonly number[]): readonly number[] =>
  numbers.includes(6) && (numbers.includes(7) || (numbers[0] ?? 0) > 7)
    ? numbers.map((each) => (each === 6 ? 13 : each)).toSorted((a, b) => a - b)
    : numbers

export function readSuffixParts(suffix: string): ChordParts | null {
  const said = wordsOf(suffix)
  if (!said) return null
  const alterations = new Set(said.alterations)
  const [first, ...more] = sixthAsThirteenth(said.numbers)
  const fifthAlone = first === 5 && more.length === 0
  const noThird = said.power && !fifthAlone && first !== undefined
  const marked = triadOf(noThird ? { ...said, power: false } : said, alterations)
  const triad = fifthAlone ? (marked === 'maj' && alterations.size === 0 ? 'power' : null) : marked
  if (!triad) return null
  let size: BuiltSize = 5
  const added = [...said.added]
  if (first === 6 || first === 2 || first === 4) {
    const tones = [first, ...more].map((each) =>
      ADDED_BY_NUMBER.get(each === 2 ? '9' : each === 4 ? '11' : String(each)),
    )
    if (tones.some((each) => each === undefined)) return null
    added.push(...tones.filter((each) => each !== undefined))
  } else if (first !== undefined && !fifthAlone) {
    const stacked = sizeOf(first, more, triad)
    if (!stacked) return null
    size = stacked.size
    added.push(...stacked.added)
  } else if (said.half || (said.majorSeventh && triad !== 'maj')) {
    size = 7
  }
  const seventh: Seventh =
    said.majorSeventh && size > 5 ? 'major' : said.diminished && size >= 7 ? 'diminished' : 'minor'
  const parts: ChordParts = {
    triad,
    size,
    seventh,
    added: ADDED_TONES.filter((tone) =>
      added.some((each) => (size > 5 ? (OVER_A_SEVENTH[each] ?? each) : each) === tone),
    ),
    alterations: ALTERATIONS.filter((each) =>
      [...alterations].some((written) => ALTERATION_OF.get(written) === each),
    ),
    ...(said.noFifth ? { noFifth: true } : {}),
    ...(noThird ? { noThird: true } : {}),
  }
  const readAll = [...alterations].every((written) => ALTERATION_OF.has(written))
  return readAll && sameParts(fitParts(parts), parts) ? parts : null
}
