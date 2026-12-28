import { Link, useParams } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { ButtonLink, PageFailure } from '@piano/ui'

export function TakeNotFound() {
  const { t } = useTranslation('common')
  const { pieceId } = useParams({ from: '/shell/edit/$pieceId/takes/$takeId' })
  return (
    <PageFailure kind="missing">
      <ButtonLink
        render={<Link to="/edit/$pieceId" params={{ pieceId }} search={{ takes: true }} />}
      >
        {t('notFound.toTakes')}
      </ButtonLink>
    </PageFailure>
  )
}
