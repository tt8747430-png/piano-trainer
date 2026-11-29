import { useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useClearsToast, WindowHeader } from '@/shared/ui'
import { Dialog, DialogContent } from '@/shared/ui/primitives/dialog'
import { SettingsDialogContext, type AdminCounts } from '../model/dialog-context'
import { settingsPlaceOf } from '../model/sections'
import { SettingsNav } from './SettingsNav'

/**
 * Settings on a laptop (claude.ai's, the board's SETDLG): a dialog over the page it was opened from,
 * the page dimmed behind; 960 by 720 at most, centred on the window as claude.ai's, 22 round. Its bar is
 * the word Settings and a close ×; on its left the nav (264, its own scroll), on its right the place
 * open, left-aligned at most 720 wide, scrolling on its own. Administration opens in the same shell.
 */
export function SettingsDialog({
  path,
  onClose,
  children,
}: {
  /** The Settings path shown (`/settings/general`, `/admin/accounts`). */
  path: string
  onClose: () => void
  /** The place's pane: its page, as it reads on its own. */
  children: ReactNode
}) {
  const { t } = useTranslation('settings')
  const place = settingsPlaceOf(path === '/settings' ? '/settings/general' : path)
  // What waits in Administration's sections, handed up by its panes for the nav to carry.
  const [counts, setCounts] = useState<AdminCounts>({})
  const dialog = useMemo(() => ({ path, showCounts: setCounts }), [path])
  // A centred layer over the screen: the toast left from before goes as it opens.
  useClearsToast(true)
  return (
    <Dialog open onOpenChange={(open) => (open ? undefined : onClose())}>
      <DialogContent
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
