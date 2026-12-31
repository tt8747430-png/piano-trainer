import { Link, useParams } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { StatusMessage, Button } from '@piano/ui'

export function TakeNotFound() {
  const { t } = useTranslation('common')
  const { pieceId } = useParams({ from: '/shell/edit/$pieceId/takes/$takeId' })
  return (
    <StatusMessage
      look="screen"
      kind="missing"
      action={
        <Button
          tone="outline"
          render={<Link to="/edit/$pieceId" params={{ pieceId }} search={{ takes: true }} />}
          size="large"
        >
          {t('notFound.toTakes')}
        </Button>
      }
    />
  )
}
