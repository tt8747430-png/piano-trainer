import { useTranslation } from 'react-i18next'
import { RankMark } from '@piano/ui'
import { stageRank, type Stage } from '../model/types'

export function StageMark({ stage }: { stage: Stage }) {
  const { t } = useTranslation('common')
  return <RankMark rank={stageRank(stage)} label={t(`stage.${stage}`)} />
}
