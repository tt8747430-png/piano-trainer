import { isRecord } from '@/shared/lib'
import { checkedChanges, wholeChanges } from './music-changes'

type Body = Record<string, unknown>

const PUBLISHED = /^built:/

function withChanges(version: unknown, source: Body | undefined): unknown {
  if (!isRecord(version) || !isRecord(version.music) || 'changes' in version) return version
  const { music, ...rest } = version
  return { ...rest, changes: source ? checkedChanges(source, music) : wholeChanges(music) }
}

export const versionsOfMusic = (body: Body): Body =>
  Array.isArray(body.versions)
    ? { ...body, versions: body.versions.map((version: unknown) => withChanges(version, body)) }
    : body

function songVersionsWithChanges(versions: unknown, song: Body | undefined): unknown {
  if (!isRecord(versions) || !Array.isArray(versions.list)) return versions
  return {
    ...versions,
    list: versions.list.map((version: unknown) =>
      withChanges(
        version,
        isRecord(version) && typeof version.id === 'string' && !PUBLISHED.test(version.id)
          ? song
          : undefined,
      ),
    ),
  }
}

export function versionsShareMusic(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const songs = Array.isArray(saved.songs) ? saved.songs.filter(isRecord) : []
  const songOf = (id: string): Body | undefined => songs.find((song) => song.id === id)
  const { versions, songVersions } = saved
  return {
    ...saved,
    ...(isRecord(versions)
      ? {
          versions: Object.fromEntries(
            Object.entries(versions).map(([id, music]) => [
              id,
              isRecord(music) ? wholeChanges(music) : music,
            ]),
          ),
        }
      : {}),
    ...(isRecord(songVersions)
      ? {
          songVersions: Object.fromEntries(
            Object.entries(songVersions).map(([id, list]) => [
              id,
              songVersionsWithChanges(list, songOf(id)),
            ]),
          ),
        }
      : {}),
  }
}
