import { PAGE_TILES } from '@piano/ui/music'
import { Link } from '@tanstack/react-router'
import { useScaleName } from '@/shared/i18n'
import { noteParam, type ScaleHolding } from '@piano/music'
import { Row } from '@piano/ui'

export function FinderScales({ scales }: { scales: readonly ScaleHolding[] }) {
  const scaleName = useScaleName()
  return (
    <ul className="flex flex-col rows-line overflow-hidden rounded-control bg-card">
      {scales.map(({ root, kind }) => (
        <li key={scaleName(root, kind)}>
          <Row
            as="link"
            title={scaleName(root, kind)}
            {...PAGE_TILES.scales}
            render={<Link to="/practice/scales" search={{ root: noteParam(root), kind }} />}
          />
        </li>
      ))}
    </ul>
  )
}
