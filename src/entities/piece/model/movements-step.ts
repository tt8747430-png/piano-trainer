import { isRecord } from '@/shared/lib'
import {
  END_TOKENS,
  endingOfToken,
  multiRest,
  numberFrom,
  repeatTimes,
  START_TOKENS,
} from './bar-tokens'
import { isSectionToken, lineTokens, readSectionMark, wordsOfToken } from './section-mark'
import { flowOfSaved } from './saved-music'
import { musicSplitAt } from './flow-split'
import { flowMusicOf, flowTitle } from './flows'
import { flowsOfMusic } from './flows-step'

type Body = Record<string, unknown>

const WRITTEN_MOVEMENT = 'Mvt'

const isMark = (token: string): boolean =>
  token === WRITTEN_MOVEMENT ||
  START_TOKENS[token] !== undefined ||
  endingOfToken(token) !== undefined ||
  multiRest(token) !== undefined ||
  numberFrom(token) !== undefined ||
  isSectionToken(token) ||
  wordsOfToken(token) !== null ||
  END_TOKENS[token] !== undefined ||
  repeatTimes(token) !== undefined

interface Movement {
  readonly bar: number
  readonly title?: string
}

function movementsIn(lines: readonly string[]): Movement[] {
  const movements: Movement[] = []
  let bar = 0
  let label: string | undefined
  for (const line of lines) {
    for (const token of lineTokens(line)) {
      const section = isSectionToken(token) ? readSectionMark(token) : null
      if (section) label = section.label
      if (token === WRITTEN_MOVEMENT) movements.push({ bar, ...(label ? { title: label } : {}) })
      if (!isMark(token)) {
        bar += 1
        label = undefined
      }
    }
  }
  return movements
}

const withoutMovements = (lines: readonly string[]): string[] =>
  lines.map((line) =>
    lineTokens(line).includes(WRITTEN_MOVEMENT)
      ? lineTokens(line)
          .filter((token) => token !== WRITTEN_MOVEMENT)
          .join(' ')
      : line,
  )

const textLines = (music: Body): string[] | null => {
  const { lines } = music
  if (!Array.isArray(lines)) return null
  const read = lines.filter((line): line is string => typeof line === 'string')
  return read.length === lines.length ? read : null
}

function flowsAt(song: Body, flow: Body, music: Body): Body[] {
  const lines = textLines(music)
  const movements = lines ? movementsIn(lines) : []
  if (!lines || movements.length === 0) return [flow]
  const plain = { ...music, lines: withoutMovements(lines) }
  const flat = flowOfSaved({ ...song, ...plain })
  const parts = flat
    ? musicSplitAt(
        flat,
        movements.map(({ bar }) => bar),
      )
    : []
  if (parts.length !== movements.length + 1) return [{ ...flow, music: plain }]
  return parts.map((part, at) => {
    const title = at === 0 ? undefined : movements[at - 1]?.title
    const named = title === undefined ? undefined : flowTitle(title)
    return {
      ...(at === 0 ? flow : {}),
      ...(named ? { title: named } : {}),
      music: flowMusicOf(part),
    }
  })
}

export function movementsSplit(body: Body): Body {
  const { flows, versions, ...song } = body
  if (!Array.isArray(flows)) return body
  const split = flows.flatMap((flow: unknown): unknown[] =>
    isRecord(flow) && isRecord(flow.music) ? flowsAt(song, flow, flow.music) : [flow],
  )
  const named =
    split.length === flows.length
      ? split
      : split.map((flow, at) => (isRecord(flow) ? { ...flow, id: `f${at + 1}` } : flow))
  return {
    ...body,
    flows: named,
    ...(Array.isArray(versions)
      ? {
          versions: versions.map((version: unknown) =>
            isRecord(version) && isRecord(version.music)
              ? { ...version, music: movementsSplit(version.music) }
              : version,
          ),
        }
      : {}),
  }
}

export const songInMovements = (body: Record<string, unknown>): Record<string, unknown> =>
  movementsSplit(flowsOfMusic(body))
