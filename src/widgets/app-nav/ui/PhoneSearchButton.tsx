import { Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@piano/ui'
import { useSearchPalette } from '@/shared/lib'

export function PhoneSearchButton() {
  const { t } = useTranslation('common')
  const palette = useSearchPalette()
  return (
    <div className="flex gap-1.5 lg:hidden">
      <Button label={t('nav.search')} icon={Search} onClick={() => palette.open()} />
    </div>
  )
}
