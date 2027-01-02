import { isRecord } from '@/shared/lib'

function named(versions: unknown): unknown {
  if (!isRecord(versions)) return versions
  const { madeOn, ...rest } = versions
  return madeOn === undefined ? versions : { ...rest, basePrints: madeOn }
}

export function basePrintsNamed(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const { versionsMadeOn, songVersions, ...rest } = saved
  return {
    ...rest,
    ...(isRecord(songVersions)
      ? {
          songVersions: Object.fromEntries(
            Object.entries(songVersions).map(([id, versions]) => [id, named(versions)]),
          ),
        }
      : songVersions === undefined
        ? {}
        : { songVersions }),
    ...(versionsMadeOn === undefined ? {} : { versionBasePrints: versionsMadeOn }),
  }
}

const byLine = (prints: unknown): unknown =>
  isRecord(prints)
    ? Object.fromEntries(
        Object.entries(prints).map(([id, flow]) => [
          id,
          isRecord(flow) && Array.isArray(flow.lines)
            ? { ...flow, lines: flow.lines.map((line: unknown) => [line]) }
            : flow,
        ]),
      )
    : prints

const eachByLine = (all: unknown): unknown =>
  isRecord(all)
    ? Object.fromEntries(Object.entries(all).map(([key, prints]) => [key, byLine(prints)]))
    : all

export function linePrintsListBars(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const { songVersions, versionBasePrints } = saved
  return {
    ...saved,
    ...(isRecord(songVersions)
      ? {
          songVersions: Object.fromEntries(
            Object.entries(songVersions).map(([id, versions]) => [
              id,
              isRecord(versions) && versions.basePrints !== undefined
                ? { ...versions, basePrints: eachByLine(versions.basePrints) }
                : versions,
            ]),
          ),
        }
      : {}),
    ...(versionBasePrints === undefined
      ? {}
      : { versionBasePrints: eachByLine(versionBasePrints) }),
  }
}
