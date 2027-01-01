import { beatIsDotted, beatsToTicks, type Meter } from '@piano/music'
import {
  MAINS,
  playedBars,
  type ArrangerNumber,
  type ChordSheet,
  type Main,
  type PlayedBar,
} from './chord-sheet'

export const SECTION = {
  intro: { 1: 0x00, 2: 0x01, 3: 0x02 },
  main: { A: 0x08, B: 0x09, C: 0x0a, D: 0x0b },
  fill: { A: 0x10, B: 0x11, C: 0x12, D: 0x13 },
  break: 0x18,
  ending: { 1: 0x20, 2: 0x21, 3: 0x22 },
} as const

export const sectionControl = (ss: number): number[] => [0xf0, 0x43, 0x7e, 0x00, ss, 0x7f, 0xf7]
const MAIN_OF = new Map<number, Main>(MAINS.map((main) => [SECTION.main[main], main]))
export const mainOf = (ss: number): Main | null => MAIN_OF.get(ss) ?? MAIN_OF.get(ss - 8) ?? null
export const isIntro = (ss: number): boolean =>
  Object.values(SECTION.intro).some((each) => each === ss)

interface ArrangerCues {
  readonly start: readonly number[]
  readonly mains: readonly (Main | null)[]
  readonly bars: readonly (readonly number[])[]
}

export function arrangerCues(sheet: ChordSheet, loop: number | null = null): ArrangerCues {
  const order = playedBars(sheet)
  const loopStart = order.find((bar) => bar.section === loop)
  const loopEnd = order.findLast((bar) => bar.section === loop)
  const mainOn = (bar: PlayedBar | undefined): Main | null =>
    bar ? (sheet.sections[bar.section]?.marks.mains[bar.repeat] ?? null) : null
  const first = order[0]
  const opening = mainOn(first)
  const intro = first ? sheet.sections[first.section]?.marks.intro : null
  const start = [
    ...(opening ? [SECTION.main[opening]] : []),
    ...(intro ? [SECTION.intro[intro]] : []),
  ]
  let playing = opening
  const mains: (Main | null)[] = []
  const bars = order.map((bar, at): number[] => {
    mains.push(playing)
    const next = bar === loopEnd ? loopStart : order[at + 1]
    const passEnds =
      bar === loopEnd || !next || next.section !== bar.section || next.repeat !== bar.repeat
    if (!passEnds) return []
    const marks = sheet.sections[bar.section]?.marks
    if (!next && marks?.ending) return [SECTION.ending[marks.ending]]
    const to = next ?? first
    const main = mainOn(to)
    const leaving = !next || next.section !== bar.section
    const into = leaving ? marks?.into : null
    if (into === 'break') {
      const cues = main && main !== playing ? [SECTION.main[main], SECTION.break] : [SECTION.break]
      playing = main ?? playing
      return cues
    }
    if (into === 'fill') {
      const lead = main ?? playing
      playing = lead
      return lead ? [SECTION.fill[lead]] : []
    }
    if (!main || main === playing) return []
    playing = main
    return [SECTION.main[main]]
  })
  return { start, mains, bars }
}

const CLOCKS_PER_QUARTER = 24

export const quartersPerBeat = (meter: Meter): number => (beatIsDotted(meter) ? 1.5 : 1)
export const clocksPerBeat = (meter: Meter): number => CLOCKS_PER_QUARTER * quartersPerBeat(meter)

const INTRO_OF = new Map<number, ArrangerNumber>([
  [SECTION.intro[1], 1],
  [SECTION.intro[2], 2],
  [SECTION.intro[3], 3],
])
const ENDINGS: readonly number[] = Object.values(SECTION.ending)
const FILLS: readonly number[] = Object.values(SECTION.fill)

export interface ArrangerPress {
  readonly bar: number
  readonly section: number
}

export interface ImitatedBar {
  readonly main: Main | null
  readonly fill: boolean
  readonly break: boolean
  readonly ending: boolean
  readonly lamp: number | null
}

interface ImitatedPlay {
  readonly intro: ArrangerNumber | null
  readonly opening: Main | null
  readonly bars: readonly ImitatedBar[]
}

const INTRO_BARS: Readonly<Record<ArrangerNumber, number>> = { 1: 2, 2: 4, 3: 8 }

export function imitatedPlay(
  sheet: ChordSheet,
  start: readonly number[] = [],
  presses: readonly ArrangerPress[] = [],
): ImitatedPlay {
  const cues = arrangerCues(sheet)
  const order = playedBars(sheet)
  let main: Main | null = null
  let intro: ArrangerNumber | null = null
  for (const ss of [...cues.start, ...start]) {
    main = (FILLS.includes(ss) ? null : mainOf(ss)) ?? main
    intro = INTRO_OF.get(ss) ?? intro
  }
  const opening = main
  const bars = order.map((bar, at): ImitatedBar => {
    const pressed = presses.filter((press) => press.bar === at).map((press) => press.section)
    const sections = [...(cues.bars[at] ?? []), ...pressed]
    const into = sheet.sections[bar.section]?.marks.into ?? null
    const played: { -readonly [K in keyof ImitatedBar]: ImitatedBar[K] } = {
      main,
      fill: into === null && bar.fill,
      break: false,
      ending: false,
      lamp: main ? SECTION.main[main] : null,
    }
    for (const ss of sections) {
      const next = mainOf(ss)
      if (next) {
        if (FILLS.includes(ss)) {
          played.fill = true
          played.lamp = ss
        }
        main = next
      }
      if (ss === SECTION.break) played.break = true
      if (ENDINGS.includes(ss)) played.ending = true
      if (ss === SECTION.break || ENDINGS.includes(ss)) played.lamp = ss
    }
    return played.break || played.ending ? { ...played, fill: false } : played
  })
  return { intro, opening, bars }
}

interface ImitatedOrder {
  readonly bars: readonly PlayedBar[]
  readonly marks: readonly ImitatedBar[]
  readonly intro: number
}

export function imitatedOrder(sheet: ChordSheet, play: ImitatedPlay): ImitatedOrder {
  const order = playedBars(sheet)
  const count = play.intro ? Math.min(INTRO_BARS[play.intro], order.length) : 0
  const opening: ImitatedBar = {
    main: play.opening,
    fill: false,
    break: false,
    ending: false,
    lamp: play.intro ? SECTION.intro[play.intro] : null,
  }
  let tick = 0
  const intro = order.slice(order.length - count).map((bar): PlayedBar => {
    const played = { ...bar, repeat: -1, startTick: tick, sectionStart: false, fill: false }
    tick += beatsToTicks(bar.beats)
    return played
  })
  return {
    bars: [...intro, ...order.map((bar) => ({ ...bar, startTick: bar.startTick + tick }))],
    marks: [...intro.map((_, at) => ({ ...opening, fill: at === count - 1 })), ...play.bars],
    intro: count,
  }
}
