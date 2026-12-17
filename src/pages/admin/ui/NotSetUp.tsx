import { CircleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Said } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'

export function NotSetUp({ onAgain }: { onAgain: () => void }) {
  const { t } = useTranslation('admin')
  return (
    <Said
      icon={CircleAlert}
      title={t('texts.notSetTitle')}
      description={t('texts.notSetLine')}
      quiet
      action={<Button onClick={onAgain}>{t('again')}</Button>}
    />
  )
}
