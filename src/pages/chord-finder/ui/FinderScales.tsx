import { PAGE_TILES } from '@piano/ui/music'
import { Link } from '@tanstack/react-router'
import { useScaleName } from '@/shared/i18n'
import { noteParam, type ScaleHolding } from '@piano/music'
import { Group, Row } from '@piano/ui'
import { useTranslation } from 'react-i18next'

export function FinderScales({ scales }: { scales: readonly ScaleHolding[] }) {
  const { t } = useTranslation('practice')
  const scaleName = useScaleName()
  return (
    <Group list label={t('chordFinder.inScales')}>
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
    </Group>
  )
}
