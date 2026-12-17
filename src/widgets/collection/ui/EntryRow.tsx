import { PieceLink, type Entry } from '@/entities/piece'
import { Row } from '@/shared/ui'
import { useEntryFace } from './use-entry-face'

export function EntryRow({
  entry,
  tile = true,
  status,
}: {
  entry: Entry
  tile?: boolean
  status?: string | undefined
}) {
  const { face, kind } = useEntryFace(entry)
  const number = entry.source?.number
  const detail = [status, face.detail].filter((part) => part !== undefined).join(' · ')
  return (
    <li>
      <Row
        as="link"
        {...face}
        detail={detail || undefined}
        {...(!tile ? {} : number === undefined ? kind : { numeral: number, paint: kind.paint })}
        render={<PieceLink entry={entry} />}
      />
    </li>
  )
}
