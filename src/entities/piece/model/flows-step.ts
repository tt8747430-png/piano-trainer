import { isRecord } from '@/shared/lib'
import { FIRST_FLOW } from './flows'
import { FLOW_FIELDS } from './types'

type Body = Record<string, unknown>

const isFlowField = (field: string): boolean => FLOW_FIELDS.some((each) => each === field)

function partsOf(body: Body): { song: Body; music: Body } {
  const song: Body = {}
  const music: Body = {}
  for (const [field, value] of Object.entries(body)) {
    if (isFlowField(field)) music[field] = value
    else song[field] = value
  }
  return { song, music }
}

export function flowsOfMusic(body: Body): Body {
  if ('flows' in body || 'progression' in body) return body
  const { versions, ...rest } = body
  const { song, music } = partsOf(rest)
  return {
    ...song,
    flows: [{ id: FIRST_FLOW, music }],
    ...(Array.isArray(versions)
      ? {
          versions: versions.map((version: unknown) =>
            isRecord(version) && isRecord(version.music)
              ? { ...version, music: flowsOfMusic(version.music) }
              : version,
          ),
        }
      : versions === undefined
        ? {}
        : { versions }),
  }
}
