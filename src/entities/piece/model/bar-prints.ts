import { isRecord, listOf, recordOf } from '@/shared/lib'
import { startMarkOfToken, END_TOKENS, repeatTimes } from './bar-tokens'
import { isSectionToken, isWordsToken, lineTokens, readSectionMark } from './section-mark'
import type { BarPrints, FlowId, FlowPrints, HandPrints, MusicPrints } from './types'

type Body = Readonly<Record<string, unknown>>

const BAR = '|'

export const barsOf = (text: unknown): readonly string[] =>
  typeof text === 'string' ? text.split(BAR).map((bar) => bar.trim()) : []

export const textOfBars = (bars: readonly string[]): string => bars.join(` ${BAR} `)

export const linesOf = (lines: unknown): readonly string[] =>
  listOf(lines).filter((line): line is string => typeof line === 'string')

export interface LineBars {
  readonly head: string
  readonly bars: readonly string[]
}

const followsItsBar = (token: string): boolean =>
  isWordsToken(token) || token in END_TOKENS || repeatTimes(token) !== undefined

const leadsItsBar = (token: string): boolean =>
  isSectionToken(token) || startMarkOfToken(token) !== undefined

export function barsOfLine(line: string): LineBars {
  const tokens = lineTokens(line)
  const head = tokens[0] !== undefined && readSectionMark(tokens[0]) ? tokens[0] : ''
  const bars: string[] = []
  let leading: string[] = []
  for (const token of head === '' ? tokens : tokens.slice(1)) {
    const last = bars.at(-1)
    if (leadsItsBar(token)) leading.push(token)
    else if (followsItsBar(token) && last !== undefined && leading.length === 0)
      bars[bars.length - 1] = `${last} ${token}`
    else {
      bars.push([...leading, token].join(' '))
      leading = []
    }
  }
  return { head, bars }
}

const FNV_OFFSET = 0x811c9dc5
const FNV_PRIME = 0x01000193
const PRINT_RADIX = 36

export function barPrint(bar: string): string {
  const text = ` ${bar} `
  let hash = FNV_OFFSET
  for (let at = 0; at < text.length; at += 1)
    hash = Math.imul(hash ^ text.charCodeAt(at), FNV_PRIME)
  return (hash >>> 0).toString(PRINT_RADIX)
}

const printsOf = (bars: readonly string[]): BarPrints => bars.map(barPrint)

const handPrints = (hands: Body): HandPrints => ({
  rh: printsOf(barsOf(hands.rh)),
  lh: printsOf(barsOf(hands.lh)),
})

function linePrints(line: string): BarPrints {
  const { head, bars } = barsOfLine(line)
  return printsOf([head, ...bars])
}

export function barPrints(music: unknown): MusicPrints {
  return Object.fromEntries(
    listOf(recordOf(music).flows).flatMap((flow): [FlowId, FlowPrints][] => {
      if (!isRecord(flow) || typeof flow.id !== 'string') return []
      const { lines, staves, hands, ossia } = recordOf(flow.music)
      return [
        [
          flow.id,
          {
            lines: linesOf(lines).map(linePrints),
            staves: listOf(staves).map((staff) => printsOf(barsOf(recordOf(staff).notes))),
            hands: handPrints(recordOf(hands)),
            ossia: handPrints(recordOf(ossia)),
          },
        ],
      ]
    }),
  )
}

const isPrint = (value: unknown): value is string =>
  typeof value === 'string' && /^[0-9a-z]{1,7}$/.test(value)

const printListOf = (value: unknown): BarPrints | null =>
  Array.isArray(value) && value.every(isPrint) ? value : null

function printListsOf(value: unknown): readonly BarPrints[] | null {
  if (!Array.isArray(value)) return null
  const lists = value.map(printListOf)
  return lists.every((list) => list !== null) ? lists : null
}

function handPrintsOf(value: unknown): HandPrints | null {
  if (!isRecord(value)) return null
  const rh = printListOf(value.rh)
  const lh = printListOf(value.lh)
  return rh && lh ? { rh, lh } : null
}

function flowPrintsOf(value: unknown): FlowPrints | null {
  if (!isRecord(value)) return null
  const lines = printListsOf(value.lines)
  const staves = printListsOf(value.staves)
  const hands = handPrintsOf(value.hands)
  const ossia = handPrintsOf(value.ossia)
  return lines && staves && hands && ossia ? { lines, staves, hands, ossia } : null
}

export function musicPrintsOf(value: unknown): MusicPrints | null {
  if (!isRecord(value)) return null
  const read: Record<FlowId, FlowPrints> = {}
  for (const [id, flow] of Object.entries(value)) {
    const prints = flowPrintsOf(flow)
    if (!prints) return null
    read[id] = prints
  }
  return read
}
