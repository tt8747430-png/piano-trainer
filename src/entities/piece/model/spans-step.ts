import { isRecord } from '@/shared/lib'
import {
  bySpanStart,
  isMeter,
  type CurveSide,
  type HairpinForm,
  type Span,
  type Tick,
} from '@/shared/lib/music'
import { readBeats, ticksIn } from './beats'
import { CLEF_TOKEN, NOTE_TOKEN, splitVoice } from './parse-hands'
import { savedSpan, type SavedSpan, type SpanBar } from './spans'
import { writtenBars } from './tempo-step'

type Body = Record<string, unknown>

const SLUR_STARTS: Readonly<Record<string, CurveSide | null>> = {
  '(': null,
  '(^': 'above',
  '(v': 'below',
}
const HAIRPIN_FLAGS: Readonly<Record<string, 'cresc' | 'dim' | 'end'>> = {
  cresc: 'cresc',
  dim: 'dim',
  '/hairpin': 'end',
}
const SPAN_WORDS = new Set([
  ...Object.keys(SLUR_STARTS),
  ...Object.keys(HAIRPIN_FLAGS),
  ')',
  'slurdash',
  'hpwords',
  'niente',
  'hppoco',
  'hpless',
  'hpmore',
])
const SLUR_PLACES = ['slur', 'arch', 'slurHead', 'slurTail']
const HAIRPIN_PLACES = ['hairpin', 'hairpinQualifier']
const SPAN_PLACES = new Set([...SLUR_PLACES, ...HAIRPIN_PLACES])

interface Flagged {
  readonly tick: Tick
  readonly voice: number
  readonly words: ReadonlySet<string>
  readonly offsets: Readonly<Record<string, number>>
  readonly shifts: Readonly<Record<string, number>>
  readonly hidden: ReadonlySet<string>
}

function places(word: string | undefined): Record<string, number> {
  if (word === undefined) return {}
  return Object.fromEntries(
    word.split('+').flatMap((part) => {
      const [kind = '', by = ''] = part.split('=')
      return kind === '' ? [] : [[kind, Number(by)]]
    }),
  )
}

function placesWord(prefix: string, all: Readonly<Record<string, number>>): string[] {
  const kept = Object.entries(all).filter(([kind]) => !SPAN_PLACES.has(kind))
  return kept.length > 0 ? [`${prefix}${kept.map(([kind, by]) => `${kind}=${by}`).join('+')}`] : []
}

function unflagged(marksText: string): {
  readonly kept: string[]
  readonly found: Omit<Flagged, 'tick' | 'voice'>
} {
  const words = marksText.split(',').map((word) => word.trim())
  const offsets = places(words.find((word) => word.startsWith('vo:'))?.slice(3))
  const shifts = places(words.find((word) => word.startsWith('ho:'))?.slice(3))
  const hiddenWord = words.find((word) => word.startsWith('hide:'))?.slice(5)
  const hidden = new Set(hiddenWord?.split('+') ?? [])
  const kept = words.flatMap((word) => {
    if (SPAN_WORDS.has(word)) return []
    if (word.startsWith('vo:')) return placesWord('vo:', offsets)
    if (word.startsWith('ho:')) return placesWord('ho:', shifts)
    if (word.startsWith('hide:')) {
      const left = [...hidden].filter((kind) => kind !== 'slur' && kind !== 'hairpin')
      return left.length > 0 ? [`hide:${left.join('+')}`] : []
    }
    return [word]
  })
  return {
    kept,
    found: {
      words: new Set(words.filter((word) => SPAN_WORDS.has(word))),
      offsets,
      shifts,
      hidden,
    },
  }
}

const isSpanned = (marksText: string): boolean =>
  marksText.split(',').some((word) => SPAN_WORDS.has(word.trim()))

const picked = (
  all: Readonly<Record<string, number>>,
  kinds: readonly string[],
): { readonly [kind: string]: number } | null => {
  const own = Object.fromEntries(Object.entries(all).filter(([kind]) => kinds.includes(kind)))
  return Object.keys(own).length > 0 ? own : null
}

function placed(
  start: Flagged,
  kinds: readonly string[],
  kind: string,
): Pick<Span, 'offset' | 'hidden'> {
  const offsets = picked(start.offsets, kinds) ?? {}
  const shifts = picked(start.shifts, kinds) ?? {}
  const parts = [...new Set([...Object.keys(offsets), ...Object.keys(shifts)])]
  return {
    ...(start.hidden.has(kind) ? { hidden: true } : {}),
    ...(parts.length > 0
      ? {
          offset: Object.fromEntries(
            parts.map((part) => [part, { x: shifts[part] ?? 0, y: offsets[part] ?? 0 }]),
          ),
        }
      : {}),
  }
}

const voiced = (voice: number): Pick<Span, 'voice'> =>
  voice === 2 || voice === 3 || voice === 4 ? { voice } : {}

interface Onset {
  readonly tick: Tick
  readonly voice: number
}

const slurFrom = (start: Flagged, to: Tick, hidden: boolean): Span => {
  const side = [...start.words].map((word) => SLUR_STARTS[word]).find(Boolean)
  const own = placed(start, SLUR_PLACES, 'slur')
  return {
    kind: 'slur',
    ...voiced(start.voice),
    from: start.tick,
    to,
    ...(side ? { side } : {}),
    ...(start.words.has('slurdash') ? { dashed: true } : {}),
    ...own,
    ...(hidden ? { hidden: true } : {}),
  }
}

const hairpinFrom = (start: Flagged, to: Tick, form: HairpinForm, hidden: boolean): Span => ({
  kind: 'hairpin',
  ...voiced(start.voice),
  from: start.tick,
  to,
  form,
  ...(start.words.has('niente') ? { niente: true } : {}),
  ...(start.words.has('hpwords') ? { words: true } : {}),
  ...(start.words.has('hppoco') ? { pocoAPoco: true } : {}),
  ...(start.words.has('hpless') ? { poco: true } : {}),
  ...(start.words.has('hpmore') ? { molto: true } : {}),
  ...placed(start, HAIRPIN_PLACES, 'hairpin'),
  ...(hidden ? { hidden: true } : {}),
})

const formOf = (flagged: Flagged): HairpinForm | null => {
  const flag = [...flagged.words].map((word) => HAIRPIN_FLAGS[word]).find(Boolean)
  return flag === 'cresc' || flag === 'dim' ? flag : null
}

const lastOnset = (onsets: readonly Onset[], after: Tick, voice?: number): Tick | null =>
  onsets
    .filter((onset) => onset.tick > after && (voice === undefined || onset.voice === voice))
    .reduce<Tick | null>((last, onset) => Math.max(last ?? onset.tick, onset.tick), null)

function paired(flagged: readonly Flagged[], onsets: readonly Onset[]): Span[] {
  const spans: Span[] = []
  const voices = [...new Set(flagged.map((each) => each.voice))]
  for (const voice of voices) {
    let slur: Flagged | null = null
    let hairpin: Flagged | null = null
    const own = flagged.filter((each) => each.voice === voice).sort((a, b) => a.tick - b.tick)
    for (const here of own) {
      if (here.words.has(')') && slur) {
        spans.push(slurFrom(slur, here.tick, false))
        slur = null
      }
      if ([...here.words].some((word) => word in SLUR_STARTS)) slur = here
      const flag = [...here.words].map((word) => HAIRPIN_FLAGS[word]).find(Boolean)
      if (!flag) continue
      const form = hairpin && formOf(hairpin)
      if (hairpin && form) spans.push(hairpinFrom(hairpin, here.tick, form, false))
      hairpin = flag === 'end' ? null : here
    }
    const slurEnd = slur && lastOnset(onsets, slur.tick, voice)
    if (slur && slurEnd !== null) spans.push(slurFrom(slur, slurEnd, true))
    const form = hairpin && formOf(hairpin)
    const hairpinEnd = hairpin && lastOnset(onsets, hairpin.tick)
    if (hairpin && form && hairpinEnd !== null)
      spans.push(hairpinFrom(hairpin, hairpinEnd, form, true))
  }
  return spans.sort(bySpanStart)
}

interface Unflagged {
  readonly text: string
  readonly spans: readonly Span[]
}

function lengthOf(written: string, start: (at: number) => Tick | null) {
  const { voice, token } = splitVoice(written)
  const [, pitches, beatsText = '', atText, marksText] = NOTE_TOKEN.exec(token) ?? []
  const beats = readBeats(beatsText, Infinity)
  const ticks = beats === null ? null : ticksIn(beats)
  const at = atText === undefined ? null : readBeats(atText, Infinity)
  return {
    voice: voice ?? 1,
    start: at === null || at < 1 ? null : start(at),
    ticks: ticks ?? 0,
    held: voice === undefined && ticks !== null,
    sounds: pitches !== undefined && pitches !== 'r',
    marksText,
  }
}

function withoutFlags(written: string, marksText: string): string {
  const { kept } = unflagged(marksText)
  const bracket = written.lastIndexOf('[')
  return `${written.slice(0, bracket)}${kept.length > 0 ? `[${kept.join(',')}]` : ''}`
}

function tokensUnflagged(
  tokens: readonly string[],
  origin: Tick,
  flagged: Flagged[],
  atOf: (at: number) => Tick | null,
  onsets: Onset[],
): string[] {
  let running = origin
  return tokens.map((token) => {
    if (token.trim() === '' || token === '|' || token === '-' || token.startsWith(CLEF_TOKEN))
      return token
    const length = lengthOf(token, atOf)
    const here = length.start ?? running
    if (length.held) running = here + length.ticks
    if (length.sounds) onsets.push({ tick: here, voice: length.voice })
    if (length.marksText === undefined || !isSpanned(length.marksText)) return token
    flagged.push({ tick: here, voice: length.voice, ...unflagged(length.marksText).found })
    return withoutFlags(token, length.marksText)
  })
}

function staffUnflagged(text: string): Unflagged {
  const flagged: Flagged[] = []
  const onsets: Onset[] = []
  const tokens = tokensUnflagged(text.split(/(\s+)/), 0, flagged, (at) => ticksIn(at - 1), onsets)
  return { text: tokens.join(''), spans: paired(flagged, onsets) }
}

function handUnflagged(text: string, bars: readonly SpanBar[]): Unflagged {
  const flagged: Flagged[] = []
  const onsets: Onset[] = []
  const written = text.split('|').map((bar, b) => {
    const origin = bars[b]?.start ?? 0
    const atOf = (at: number) => {
      const into = ticksIn(at - 1)
      return into === null ? null : origin + into
    }
    return tokensUnflagged(bar.split(/(\s+)/), origin, flagged, atOf, onsets).join('')
  })
  return { text: written.join('|'), spans: paired(flagged, onsets) }
}

const isText = (value: unknown): value is string => typeof value === 'string'

const saved = (spans: readonly Span[], bars: readonly SpanBar[]): SavedSpan[] =>
  spans.map((span) => savedSpan(span, bars))

function handsUnflagged(
  hands: unknown,
  bars: readonly SpanBar[],
): { readonly hands: unknown; readonly spans: Record<string, SavedSpan[]> } {
  if (!isRecord(hands)) return { hands, spans: {} }
  const spans: Record<string, SavedSpan[]> = {}
  const moved = Object.fromEntries(
    Object.entries(hands).map(([hand, text]) => {
      if (!isText(text)) return [hand, text]
      const done = handUnflagged(text, bars)
      if (done.spans.length > 0) spans[hand] = saved(done.spans, bars)
      return [hand, done.text]
    }),
  )
  return { hands: moved, spans }
}

const SPAN_FLAGS = /\[[^\]]*(?:\(|\)|cresc|dim|\/hairpin|hpwords|niente|hppoco|hpless|hpmore)/

export function spansOfFlags(body: Body): Body {
  const { lines, staves, hands, ossia, versions, meter } = body
  const inVersions = Array.isArray(versions)
    ? {
        versions: versions.map((version: unknown) =>
          isRecord(version) && isRecord(version.music)
            ? { ...version, music: spansOfFlags(version.music) }
            : version,
        ),
      }
    : {}
  if (!SPAN_FLAGS.test(JSON.stringify([staves, hands, ossia]))) return { ...body, ...inVersions }
  if (!Array.isArray(lines) || !lines.every(isText) || !isMeter(meter))
    return { ...body, ...inVersions }
  const bars = writtenBars(lines, meter)
  const movedStaves = Array.isArray(staves)
    ? staves.map((staff: unknown) => {
        if (!isRecord(staff) || !isText(staff.notes)) return staff
        const moved = staffUnflagged(staff.notes)
        return {
          ...staff,
          notes: moved.text,
          ...(moved.spans.length > 0 ? { spans: saved(moved.spans, bars) } : {}),
        }
      })
    : staves
  const movedHands = handsUnflagged(hands, bars)
  const movedOssia = handsUnflagged(ossia, bars)
  return {
    ...body,
    ...inVersions,
    ...(staves === undefined ? {} : { staves: movedStaves }),
    ...(hands === undefined ? {} : { hands: movedHands.hands }),
    ...(ossia === undefined ? {} : { ossia: movedOssia.hands }),
    ...(Object.keys(movedHands.spans).length > 0 ? { handSpans: movedHands.spans } : {}),
    ...(Object.keys(movedOssia.spans).length > 0 ? { ossiaSpans: movedOssia.spans } : {}),
  }
}
