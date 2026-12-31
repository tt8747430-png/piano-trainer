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
