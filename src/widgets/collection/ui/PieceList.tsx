import type { Entry } from '@/entities/piece'
import { EntryRow } from './EntryRow'

interface PieceGroup {
  readonly id: string
  readonly heading: string | null
  readonly entries: readonly Entry[]
}

const rowsNeedTiles = (entries: readonly Entry[]): boolean =>
  entries.some((entry) => entry.source?.number !== undefined || entry.kind !== 'song')

export function PieceList({ groups }: { groups: readonly PieceGroup[] }) {
  return (
    <div className="flex flex-col gap-8">
      {groups.map((group) => (
        <section
          key={group.id}
          aria-labelledby={group.heading === null ? undefined : `pieces-${group.id}`}
          className="flex flex-col gap-3"
        >
          {group.heading === null ? null : (
            <h2 id={`pieces-${group.id}`} className="text-2xl">
              {group.heading}
            </h2>
          )}
          <ul className="grid-cards gap-2 *:card">
            {group.entries.map((entry) => (
              <EntryRow key={entry.id} entry={entry} tile={rowsNeedTiles(group.entries)} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
