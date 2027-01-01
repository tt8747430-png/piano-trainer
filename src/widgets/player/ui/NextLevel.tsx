import { Group, Row } from '@piano/ui'
import { useTranslation } from 'react-i18next'

export interface LevelOffer {
  readonly name: string
  readonly go: () => void
}

export function NextLevel({ name, go }: LevelOffer) {
  const { t } = useTranslation('player')
  return (
    <Group>
      <Row title={t('run.nextLevel')} detail={name} opens onClick={go} />
    </Group>
  )
}
