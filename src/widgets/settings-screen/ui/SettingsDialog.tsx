import { useMemo, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useClearsToast } from '@piano/ui'
import { WindowHeader } from '@/shared/ui'
import { Dialog, DialogContent } from '@piano/ui/primitives/dialog'
import { SettingsDialogContext, type AdminCounts } from '../model/dialog-context'
import { settingsPageAt, settingsPlaceOf } from '../model/sections'
import { SettingsNav } from './SettingsNav'

export function SettingsDialog({
  path,
  onClose,
  children,
}: {
  path: string
  onClose: () => void
  children: ReactNode
}) {
  const { t } = useTranslation('settings')
  const place = settingsPlaceOf(settingsPageAt(path))
  const [counts, setCounts] = useState<AdminCounts>({})
  const dialog = useMemo(() => ({ path, showCounts: setCounts }), [path])
  const popup = useRef<HTMLDivElement>(null)
  useClearsToast(true)
  return (
    <Dialog open onOpenChange={(open) => (open ? undefined : onClose())}>
      <DialogContent
        ref={popup}
        initialFocus={popup}
        showCloseButton={false}
        className="flex h-(--window-height) w-[min(60rem,calc(100vw-10rem))] max-w-none flex-col gap-0 overflow-hidden rounded-sheet bg-card p-0 text-base text-foreground window-shadow sm:max-w-none"
      >
        <WindowHeader inset="app" title={t('title')} closeLabel={t('dialog.close')} />
        <div className="grid min-h-0 flex-1 grid-cols-[16.5rem_minmax(0,1fr)]">
          <nav
            aria-label={t('title')}
            className="scrollbar-none flex min-h-0 flex-col gap-5 overflow-y-auto overscroll-contain border-r border-border px-3 pt-4 pb-5"
          >
            <SettingsNav place={place} counts={counts} />
          </nav>
          <div className="min-h-0 min-w-0 overflow-y-auto overscroll-contain px-8 pt-4 pb-10">
            <SettingsDialogContext value={dialog}>
              <div className="flex flex-col">{children}</div>
            </SettingsDialogContext>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
