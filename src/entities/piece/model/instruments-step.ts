import { isRecord } from '@/shared/lib'

type Body = Record<string, unknown>

function playerInstruments(player: unknown): unknown {
  if (!isRecord(player) || 'instruments' in player) return player
  const { instrument, staves, ...rest } = player
  return {
    ...rest,
    instruments: [{ ...(instrument === undefined ? {} : { instrument }), staves }],
  }
}

export function instrumentsOfPlayers(body: Body): Body {
  const { players, versions } = body
  return {
    ...body,
    ...(Array.isArray(players) ? { players: players.map(playerInstruments) } : {}),
    ...(Array.isArray(versions)
      ? {
          versions: versions.map((version: unknown) =>
            isRecord(version) && isRecord(version.music)
              ? { ...version, music: instrumentsOfPlayers(version.music) }
              : version,
          ),
        }
      : {}),
  }
}
