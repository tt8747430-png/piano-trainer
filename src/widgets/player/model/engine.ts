import type { SongBand } from '@/entities/piece'
import { variationParts, type Style } from '@/entities/pattern'
import { PLAY_DELAY, type AudioOutput, type PlayHandle } from '@/shared/api/audio'
import {
  MIDI_DIVISION,
  noteEvents,
  standardMidiFile,
  type MidiNote,
  type MidiTrack,
  type TimedMidiEvent,
} from '@/shared/lib'
import {
  arrangeStyle,
  imitatedOrder,
  imitatedPlay,
  MAINS,
  playOrder,
  sheetToChart,
  type ArrangerPress,
  type Band,
  type BandBar,
  type ChordSheet,
  type DrumVoice,
  type ImitatedBar,
  type Performance,
  type PlayedBar,
  VARIATIONS,
  writtenOrder,
} from '@/shared/lib/arrangement'
import {
  barTicks,
  beatsPerBar,
  beatsToTicks,
  GM_PROGRAMS,
  isBassSound,
  isCompound,
  meterParts,
  TICKS_PER_BEAT,
  type BassSound,
  type KeyboardSound,
  type Tick,
} from '@/shared/lib/music'
import {
  gainVelocity,
  sampledNotes,
  SWING_SHARE,
  type DrumKit,
  type KitPiece,
  type Sound,
} from '@/shared/lib/schedule'
import type { Ticker } from '@/shared/lib/ticker'

export interface PlayPlan {
  readonly sheet: ChordSheet
  readonly style: Style
  readonly tempo: number
  readonly settings: SongBand
  readonly block?: boolean
  readonly silent?: boolean
  readonly arranger?: ArrangerTake
}

export interface ArrangerTake {
  readonly start: readonly number[]
  readonly presses: readonly ArrangerPress[]
}

export interface BoxPlace {
  readonly section: number
  readonly index: number
}
export interface TransportState {
  readonly playing: boolean
  readonly lit: BoxPlace | null
  readonly beat: number | null
  readonly lamp: number | null
  readonly counting: number | null
}

const LOOKAHEAD = 0.1
const FADE_BEATS = 2
const TAIL = 3
const LEGATO = 0.95

const kitPiece = (voice: DrumVoice): KitPiece => voice

type VoicedBand = Band & { readonly bassSound: BassSound; readonly kit: DrumKit }

function swung(tick: Tick): number {
  const beat = Math.floor(tick / TICKS_PER_BEAT) * TICKS_PER_BEAT
  const into = tick - beat
  const half = TICKS_PER_BEAT / 2
  const long = TICKS_PER_BEAT * SWING_SHARE.medium
  return (
    beat +
    (into <= half ? (into * long) / half : long + ((into - half) * (TICKS_PER_BEAT - long)) / half)
  )
}

interface Window {
  readonly bar: number
  readonly from: Tick
  readonly to: Tick
  readonly box: BoxPlace
}

function windowsOf(bars: readonly PlayedBar[]): Window[] {
  return bars.flatMap((bar, index) =>
    bar.chords.map((chord) => ({
      bar: index,
      from: bar.startTick + beatsToTicks(chord.from),
      to: bar.startTick + beatsToTicks(chord.from + chord.beats),
      box: { section: bar.section, index: chord.index },
    })),
  )
}

function windowClicks(
  barStart: Tick,
  window: Window,
  meter: ChordSheet['meter'],
  seconds: (ticks: Tick) => number,
): Sound[] {
  const beats = beatsPerBar(meter)
  const step = barTicks(meter) / beats
  const clicks: Sound[] = []
  for (
    let beat = Math.ceil((window.from - barStart) / step);
    barStart + beat * step < window.to;
    beat++
  )
    clicks.push({
      kind: 'click',
      at: seconds(barStart + beat * step - window.from),
      accent: beat % beats === 0,
    })
  return clicks
}

function windowSounds(
  band: VoicedBand,
  keys: KeyboardSound,
  window: Window,
  seconds: (ticks: Tick) => number,
  swing: boolean,
  tail: number,
): Sound[] {
  const inside = (tick: Tick) => tick >= window.from && tick < window.to
  const place = (tick: Tick) => seconds(swing ? swung(tick - window.from) : tick - window.from)
  const length = (start: Tick, ticks: Tick) => {
    const end = Math.min(start + ticks, window.to)
    return Math.max(0.05, seconds(end - start) * LEGATO + (start + ticks >= window.to ? tail : 0))
  }
  const piano: Sound[] = (band.piano?.notes ?? []).flatMap((note) =>
    inside(note.startTick) && note.silent !== true
      ? [
          {
            kind: 'note' as const,
            midi: note.midi,
            at: place(note.startTick),
            duration: length(note.startTick, note.durationTicks),
            velocity: note.velocity,
            instrument: keys,
          },
        ]
      : [],
  )
  return [...piano]
    .concat(
      band.bass.flatMap((note) =>
        inside(note.startTick)
          ? [
              {
                kind: 'note' as const,
                midi: note.midi,
                at: seconds(note.startTick - window.from),
                duration: length(note.startTick, note.durationTicks),
                velocity: note.velocity,
                instrument: band.bassSound,
              },
            ]
          : [],
      ),
    )
    .concat(
      band.drums.flatMap((hit) =>
        inside(hit.tick)
          ? [
              {
                kind: 'drum' as const,
                at: seconds(hit.tick - window.from),
                piece: kitPiece(hit.voice),
                velocity: hit.velocity,
                kit: band.kit,
              },
            ]
          : [],
      ),
    )
    .sort((a, b) => a.at - b.at)
}

interface Arranged {
  readonly sheet: ChordSheet
  readonly style: Style
  readonly block: boolean
  readonly take: ArrangerTake | undefined
  readonly band: VoicedBand
  readonly windows: readonly Window[]
  readonly marks: readonly ImitatedBar[] | null
  readonly intro: number
}

function bandBar(sheet: ChordSheet, style: Style, bar: PlayedBar, marks?: ImitatedBar): BandBar {
  const variation =
    (marks?.main ? VARIATIONS[MAINS.indexOf(marks.main)] : undefined) ??
    sheet.sections[bar.section]?.variation ??
    1
  return {
    parts: variationParts(style, variation),
    fill: marks ? marks.fill : bar.fill,
    break: marks?.break === true,
    ending: marks?.ending === true,
  }
}

export function writtenPiano(sheet: ChordSheet, style: Style, block: boolean): Performance | null {
  const bars = writtenOrder(sheet)
  const plays = bars.map((bar) => bandBar(sheet, style, bar))
  return arrangeStyle(sheetToChart(sheet, bars), bars, plays, { swing: style.swing, block }).piano
}

function arranged(plan: PlayPlan, last: Arranged | null): Arranged {
  const block = plan.block === true
  const take = plan.arranger
  if (
    last &&
    last.sheet === plan.sheet &&
    last.style === plan.style &&
    last.block === block &&
    last.take === take
  )
    return last
  const { sheet, style } = plan
  const order = take ? imitatedOrder(sheet, imitatedPlay(sheet, take.start, take.presses)) : null
  const bars = order?.bars ?? playOrder(sheet)
  const plays = bars.map((bar, at) => bandBar(sheet, style, bar, order?.marks[at]))
  const band = arrangeStyle(sheetToChart(sheet, bars), bars, plays, {
    swing: style.swing,
    block,
  })
  return {
    sheet,
    style,
    block,
    take,
    band: { ...band, bassSound: style.bass, kit: style.kit },
    windows: windowsOf(band.bars),
    marks: order?.marks ?? null,
    intro: order?.intro ?? 0,
  }
}

export function bandSounds(plan: PlayPlan): {
  readonly sounds: readonly Sound[]
  readonly seconds: number
  readonly gain: (sound: Sound) => number
} {
  const { band, windows, style } = arranged(plan, null)
  const seconds = (ticks: Tick) => (ticks * 60) / (plan.tempo * TICKS_PER_BEAT)
  const sounds = windows.flatMap((window, at) => {
    const from = seconds(window.from)
    return windowSounds(
      band,
      plan.settings.sound,
      window,
      seconds,
      style.swing,
      at === windows.length - 1 ? TAIL : 0,
    ).map((sound) => ({ ...sound, at: sound.at + from }))
  })
  return {
    sounds,
    seconds: seconds(band.totalTicks) + TAIL,
    gain: (sound) => mixGain(plan.settings, sound),
  }
}

const DRUM_KEYS: Readonly<Record<DrumVoice, number>> = {
  kick: 36,
  snare: 38,
  rim: 37,
  hatClosed: 42,
  hatOpen: 46,
  hatPedal: 44,
  ride: 51,
  rideBell: 53,
  crash: 49,
  tomHigh: 50,
  tomMid: 47,
  tomFloor: 43,
}
const KIT_PROGRAMS: Readonly<Record<DrumKit, number>> = { sticks: 0, brushes: 40 }
const PIANO_CHANNEL = 0
const BASS_CHANNEL = 1
const DRUM_CHANNEL = 9
const HIT_TICKS = MIDI_DIVISION / 4

interface BandNames {
  readonly piano: string
  readonly bass: string
  readonly drums: string
}

export function bandMidi(plan: PlayPlan, title: string, names: BandNames): Uint8Array<ArrayBuffer> {
  const { band, style } = arranged(plan, null)
  const compound = isCompound(plan.sheet.meter)
  const click = compound ? 1.5 : 1
  const fileTick = (tick: number) => Math.round((tick * MIDI_DIVISION * click) / TICKS_PER_BEAT)
  const end = fileTick(band.totalTicks)
  const { count, unit } = meterParts(plan.sheet.meter)
  const playing = (part: keyof Pick<SongBand, 'piano' | 'bass' | 'drums'>) =>
    plan.settings[part].on && plan.settings[part].level > 0
  const track = (name: string, events: readonly TimedMidiEvent[]): MidiTrack => ({
    events: [{ tick: 0, kind: 'name', text: name }, ...events],
    end,
  })
  const pianoTick = (tick: Tick) => (style.swing ? swung(tick) : tick)
  const piano: MidiNote[] = (band.piano?.notes ?? []).flatMap((note) =>
    note.silent === true
      ? []
      : [
          {
            key: note.midi,
            on: fileTick(pianoTick(note.startTick)),
            off: fileTick(
              pianoTick(Math.min(note.startTick + note.durationTicks, band.totalTicks)),
            ),
            velocity: gainVelocity(note.velocity),
          },
        ],
  )
  const bass: MidiNote[] = band.bass.map((note) => ({
    key: note.midi,
    on: fileTick(note.startTick),
    off: fileTick(Math.min(note.startTick + note.durationTicks, band.totalTicks)),
    velocity: gainVelocity(note.velocity),
  }))
  const drums: MidiNote[] = band.drums.map((hit) => ({
    key: DRUM_KEYS[hit.voice],
    on: fileTick(hit.tick),
    off: fileTick(hit.tick) + HIT_TICKS,
    velocity: Math.min(127, Math.max(1, Math.round(127 * hit.velocity))),
  }))
  return standardMidiFile([
    track(title, [
      { tick: 0, kind: 'time', count, unit, click },
      { tick: 0, kind: 'tempo', quarters: plan.tempo * click },
    ]),
    ...(playing('piano')
      ? [
          track(names.piano, [
            {
              tick: 0,
              kind: 'program',
              channel: PIANO_CHANNEL,
              program: GM_PROGRAMS[plan.settings.sound],
            },
            ...noteEvents(piano, PIANO_CHANNEL),
          ]),
        ]
      : []),
    ...(playing('bass')
      ? [
          track(names.bass, [
            { tick: 0, kind: 'program', channel: BASS_CHANNEL, program: GM_PROGRAMS[style.bass] },
            ...noteEvents(bass, BASS_CHANNEL),
          ]),
        ]
      : []),
    ...(playing('drums')
      ? [
          track(names.drums, [
            { tick: 0, kind: 'program', channel: DRUM_CHANNEL, program: KIT_PROGRAMS[style.kit] },
            ...noteEvents(drums, DRUM_CHANNEL),
          ]),
        ]
      : []),
  ])
}

function mixGain(settings: SongBand, sound: Sound): number {
  const part =
    sound.kind === 'drum'
      ? settings.drums
      : sound.kind === 'note' && sound.instrument !== undefined && isBassSound(sound.instrument)
        ? settings.bass
        : sound.kind === 'note'
          ? settings.piano
          : null
  const level = part === null ? 1 : part.on ? part.level / 100 : 0
  return level * (settings.volume / 100)
}

const recordedSounds = (sounds: readonly Sound[]): Sound[] => [
  ...sampledNotes(sounds),
  ...sounds.filter((sound) => sound.kind === 'drum'),
]

export function createChordEngine({
  audio,
  ticker,
  plan,
  onChange = () => {},
  onBar = () => {},
}: {
  audio: Pick<
    AudioOutput,
    'play' | 'stop' | 'now' | 'isPlaying' | 'unlock' | 'need' | 'soundsReady'
  >
  ticker: Ticker
  plan: () => PlayPlan
  onChange?: () => void
  onBar?: (bar: number, at: number) => void
}) {
  let state: TransportState = { playing: false, lit: null, beat: null, lamp: null, counting: null }
  let cache: Arranged | null = null
  let stopTicker: (() => void) | null = null
  let next: { bar: number; beat: number } | null = null
  let nextAt = 0
  let count: { readonly from: number; readonly perBeat: number; readonly beats: number } | null =
    null
  let loop: number | null = null
  let queued: {
    at: number
    box: BoxPlace
    beat: number
    perBeat: number
    lamp: number | null
    handle: PlayHandle
  }[] = []
  let fading: { from: number; seconds: number } | null = null
  let ending: number | null = null
  let pass = 0

  const set = (change: Partial<TransportState>) => {
    const changed = { ...state, ...change }
    if (
      changed.playing === state.playing &&
      sameBox(changed.lit, state.lit) &&
      changed.beat === state.beat &&
      changed.lamp === state.lamp &&
      changed.counting === state.counting
    )
      return
    state = changed
    onChange()
  }
  const fade = () => {
    if (!fading) return 1
    const into = audio.now() - fading.from
    return Math.max(0, 1 - into / fading.seconds)
  }
  const gain = (sound: Sound) =>
    (plan().silent && sound.kind !== 'click' ? 0 : mixGain(plan().settings, sound)) * fade()

  const finish = () => {
    stopTicker?.()
    stopTicker = null
    next = null
    queued = []
    fading = null
    ending = null
    set({ playing: false, lit: null, beat: null, lamp: null, counting: null })
  }

  const range = ({ band, intro }: Arranged) => {
    const whole = { first: intro, last: band.bars.length - 1 }
    if (loop === null) return whole
    const first = band.bars.findIndex((bar, at) => at >= intro && bar.section === loop)
    const last = band.bars.findLastIndex((bar) => bar.section === loop)
    return first < 0 ? whole : { first, last }
  }

  const queue = () => {
    while (next && nextAt <= audio.now() + LOOKAHEAD) {
      const current = plan()
      cache = arranged(current, cache)
      const { band, windows, marks } = cache
      const { first, last } = range(cache)
      if (band.bars.length === 0) return finish()
      const at = next
      const inIntro = at.bar < cache.intro && loop === null
      if (at.bar > last || (at.bar < first && !inIntro)) next = { bar: first, beat: 0 }
      const cursor = next
      const window =
        windows.find(
          (each) =>
            each.bar === cursor.bar &&
            each.from - (band.bars[cursor.bar]?.startTick ?? 0) >= beatsToTicks(cursor.beat),
        ) ?? windows.find((each) => each.bar === cursor.bar)
      if (!window) return finish()
      const seconds = (ticks: Tick) => (ticks * 60) / (current.tempo * TICKS_PER_BEAT)
      const isLast = window.bar === last && windows.at(-1) === window && loop === null
      const plays = current.settings.plays
      const following = windows[windows.indexOf(window) + 1]
      const ended = marks?.[window.bar]?.ending === true && following?.bar !== window.bar
      const ringing = ended || (isLast && plays > 0 && pass >= plays - 1)
      const sounds = windowSounds(
        band,
        current.settings.sound,
        window,
        seconds,
        current.style.swing,
        ringing ? TAIL : 0,
      )
      if (current.settings.click)
        sounds.push(
          ...windowClicks(
            band.bars[window.bar]?.startTick ?? 0,
            window,
            current.sheet.meter,
            seconds,
          ),
        )
      const handle = audio.play(sounds, nextAt, gain)
      if (window.from === band.bars[window.bar]?.startTick) onBar(window.bar, nextAt)
      queued = [
        ...queued.filter((each) => each.at > audio.now() - 10),
        {
          at: nextAt,
          box: window.box,
          beat: (window.from - (band.bars[window.bar]?.startTick ?? 0)) / TICKS_PER_BEAT,
          perBeat: seconds(TICKS_PER_BEAT),
          lamp: marks?.[window.bar]?.lamp ?? null,
          handle,
        },
      ]
      const length = seconds(window.to - window.from)
      nextAt += length
      if (ringing) {
        ending = nextAt + TAIL
        next = null
      } else if (following && following.bar <= last) {
        const barStart = band.bars[following.bar]?.startTick ?? 0
        next = { bar: following.bar, beat: (following.from - barStart) / TICKS_PER_BEAT }
      } else {
        if (window.bar === last) pass += 1
        next = { bar: first, beat: 0 }
      }
    }
  }

  const countingAt = (now: number): number | null => {
    if (!count) return null
    const into = Math.floor(Math.max(0, now - count.from) / count.perBeat)
    if (into >= count.beats) {
      count = null
      return null
    }
    return count.beats - into
  }
  const tick = () => {
    const now = audio.now()
    if (fading) {
      if (now >= fading.from + fading.seconds) {
        audio.stop()
        finish()
      }
      return
    }
    const latest = queued.at(-1)
    if (latest && !audio.isPlaying(latest.handle) && now < latest.handle.until - 0.01)
      return finish()
    if (ending !== null && now >= ending) return finish()
    queue()
    const sounding = queued.findLast((each) => each.at <= now + 1e-9) ?? queued[0]
    set({
      lit: sounding?.box ?? null,
      beat: sounding
        ? sounding.beat + Math.floor(Math.max(0, now - sounding.at) / sounding.perBeat)
        : null,
      lamp: sounding?.lamp ?? null,
      counting: countingAt(now),
    })
  }

  return {
    async ready(): Promise<void> {
      const { sounds } = bandSounds(plan())
      await Promise.all([audio.soundsReady(), audio.need(recordedSounds(sounds))])
    },
    play({
      loop: section = null,
      from,
      at: given,
    }: { loop?: number | null; from?: BoxPlace; at?: number } = {}): number {
      if (stopTicker) finish()
      void audio.unlock()
      audio.stop()
      loop = section
      const current = plan()
      cache = arranged(current, cache)
      const { first } = range(cache)
      const { intro, windows } = cache
      const start = from
        ? windows.find((each) => each.bar >= intro && sameBox(each.box, from))
        : undefined
      next = start
        ? {
            bar: start.bar,
            beat: (start.from - (cache.band.bars[start.bar]?.startTick ?? 0)) / TICKS_PER_BEAT,
          }
        : { bar: loop === null ? 0 : first, beat: 0 }
      const at = Math.max(given ?? 0, audio.now() + PLAY_DELAY)
      nextAt = at
      count = null
      if (current.settings.countIn) {
        const beats = beatsPerBar(current.sheet.meter)
        const bar = (barTicks(current.sheet.meter) * 60) / (current.tempo * TICKS_PER_BEAT)
        const clicks: Sound[] = Array.from(
          { length: beats * current.settings.countIn },
          (_, i) => ({ kind: 'click', at: (i * bar) / beats, accent: i % beats === 0 }),
        )
        audio.play(clicks, at, gain)
        count = { from: at, perBeat: bar / beats, beats: clicks.length }
        nextAt = at + bar * current.settings.countIn
      }
      fading = null
      ending = null
      pass = 0
      queued = []
      state = { playing: true, lit: null, beat: null, lamp: null, counting: count?.beats ?? null }
      queue()
      state = {
        playing: true,
        lit: queued[0]?.box ?? null,
        beat: queued[0]?.beat ?? null,
        lamp: queued[0]?.lamp ?? null,
        counting: count?.beats ?? null,
      }
      onChange()
      stopTicker = ticker(tick)
      return queued[0]?.at ?? nextAt
    },
    stop() {
      if (!stopTicker || fading) return
      const tempo = plan().tempo
      fading = { from: audio.now(), seconds: (FADE_BEATS * 60) / tempo }
      next = null
      set({ playing: false, lit: null, beat: null, lamp: null, counting: null })
    },
    nextBar(): number {
      if (!next || !cache) return 0
      return Math.max(0, next.bar + (next.beat > 0 ? 1 : 0) - cache.intro)
    },
    loop(section: number | null) {
      loop = section
    },
    state: () => state,
    dispose() {
      if (stopTicker) audio.stop()
      finish()
    },
  }
}

const sameBox = (a: BoxPlace | null, b: BoxPlace | null) =>
  a === b || (a !== null && b !== null && a.section === b.section && a.index === b.index)
