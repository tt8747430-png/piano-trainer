import { Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { RoundButton } from '@/shared/ui'
import { useSearchPalette } from '@/widgets/search-palette'

export function PlaceActions() {
  const { t } = useTranslation('common')
  const palette = useSearchPalette()
  return (
    <div className="flex gap-1.5 lg:hidden">
      <RoundButton label={t('nav.search')} icon={Search} onClick={() => palette.open()} />
    </div>
  )
}
