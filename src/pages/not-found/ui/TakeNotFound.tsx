import { Link, useParams } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { ButtonLink } from '@piano/ui'
import { NotFound } from '@/shared/ui'

export function TakeNotFound() {
  const { t } = useTranslation('common')
  const { pieceId } = useParams({ from: '/shell/edit/$pieceId/takes/$takeId' })
  return (
    <NotFound>
      <ButtonLink
        render={<Link to="/edit/$pieceId" params={{ pieceId }} search={{ takes: true }} />}
      >
        {t('notFound.toTakes')}
      </ButtonLink>
    </NotFound>
  )
}
