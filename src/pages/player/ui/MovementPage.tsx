import { useTranslation } from 'react-i18next'
import type { FlowCast, FlowId } from '@/entities/piece'
import { movementName } from '../model/movement-name'
import { Group, Row } from '@/shared/ui'

export function MovementPage({
  casts,
  shown,
  onChoose,
}: {
  casts: readonly FlowCast[]
  shown: FlowId
  onChoose: (id: FlowId) => void
}) {
  const { t } = useTranslation('player')
  return (
    <Group label={t('movement.title')}>
      {casts.map((cast) => (
        <Row
          key={cast.id}
          as="check"
          title={movementName(casts, cast.id, (n) => t('movement.untitled', { n }))}
          checked={cast.id === shown}
          onCheckedChange={() => onChoose(cast.id)}
        />
      ))}
    </Group>
  )
}
