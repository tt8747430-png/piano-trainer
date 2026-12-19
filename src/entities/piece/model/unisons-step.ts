import { isRecord } from '@/shared/lib'

type Body = Record<string, unknown>

function rulesWithoutUnisons(notation: Body): Body | undefined {
  const { unisons: _unisons, ...rules } = notation
  return Object.keys(rules).length > 0 ? rules : undefined
}

export function notationWithoutUnisons(body: Body): Body {
  const { notation, versions, ...rest } = body
  const rules = isRecord(notation) ? rulesWithoutUnisons(notation) : notation
  return {
    ...rest,
    ...(rules === undefined ? {} : { notation: rules }),
    ...(Array.isArray(versions)
      ? {
          versions: versions.map((version: unknown) =>
            isRecord(version) && isRecord(version.music)
              ? { ...version, music: notationWithoutUnisons(version.music) }
              : version,
          ),
        }
      : {}),
  }
}
