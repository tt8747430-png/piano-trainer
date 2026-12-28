import { useTranslation } from 'react-i18next'
import { EditActions, PHONE_ACTION } from '@/features/edit-score'
import { SheetLayoutKey } from '@/widgets/player-setup'
import { Toolbar } from '@piano/ui'
import { cn } from '@piano/ui/lib'

const EDIT_BAR = {
  row: 'z-under-dock bg-card px-3 small-phone:px-0',
  inBar:
    'z-dock -mt-15 mr-[7.75rem] ml-auto w-[calc(100vw-28.75rem)] max-w-96 overflow-x-auto overscroll-x-contain scrollbar-none',
} as const

export function PhoneEditBar({ place }: { place: keyof typeof EDIT_BAR }) {
  const { t } = useTranslation('editor')
  return (
    <Toolbar
      label={t('editActions')}
      className={cn('relative h-14 shrink-0 justify-between', EDIT_BAR[place])}
    >
      <EditActions />
      <SheetLayoutKey className={PHONE_ACTION} />
    </Toolbar>
  )
}
