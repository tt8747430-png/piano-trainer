import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/primitives/button'
import type { LibraryPage } from '../model/use-library-page'

export function SelectAll({ select }: { select: LibraryPage['select'] }) {
  const { t } = useTranslation('common')
  return (
    <Button variant="link" className="px-0 text-link" onClick={select.toggleAll}>
      {t(select.all ? 'picker.clearAll' : 'picker.selectAll')}
    </Button>
  )
}
