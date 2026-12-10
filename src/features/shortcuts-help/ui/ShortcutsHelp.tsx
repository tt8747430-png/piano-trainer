import { X } from 'lucide-react'
import { useCallback, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, LAPTOP, useMediaQuery } from '@/shared/lib'
import { useListedShortcuts, useShortcuts } from '@/shared/lib/shortcuts'
import { Sheet, SheetContent, useClearsToast } from '@/shared/ui'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/ui/primitives/dialog'
import { Kbd, KbdGroup } from '@/shared/ui/primitives/kbd'
import { OpenShortcutsContext } from './open-shortcuts'

function ShortcutsList() {
  const groups = useListedShortcuts()
  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => (
        <section key={group.name} className="flex flex-col">
          <h3 className="pb-1 font-sans text-sm text-muted-foreground">{group.name}</h3>
          {group.rows.map((row) => (
            <div
              key={row.label}
              className="flex min-h-11 items-center justify-between gap-4 border-b border-hairline py-2 last:border-b-0"
            >
              <span>{row.label}</span>
              <KbdGroup className="shrink-0">
                {row.keys.map((key, index) => (
                  <Kbd key={`${index}:${key}`} className="h-7 min-w-7 px-2 text-sm">
                    {key}
                  </Kbd>
                ))}
              </KbdGroup>
            </div>
          ))}
        </section>
      ))}
    </div>
  )
}

const THREE_COLUMNS = 8

function takesThree(groups: readonly { readonly rows: readonly unknown[] }[]): boolean {
  const rows = groups.reduce((sum, group) => sum + group.rows.length, 0)
  const most = Math.max(0, ...groups.map((group) => group.rows.length))
  return rows > THREE_COLUMNS && groups.length >= 3 && most * 2 <= rows
}

function ShortcutsCard({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange(open: boolean): void
}) {
  const { t } = useTranslation('common')
  const groups = useListedShortcuts()
  const three = takesThree(groups)
  useClearsToast(open)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className={cn(
          'top-30 flex -translate-y-0 flex-col gap-0 overflow-hidden bg-card p-0 text-base text-foreground shadow-[0_0_0_1px_var(--color-border),var(--elevation-2)] ring-0',
          three ? 'sm:max-w-210' : 'sm:max-w-160',
        )}
      >
        <header className="flex h-16 shrink-0 items-center pr-2 pl-6 shadow-[inset_0_-1px_0_var(--color-border)]">
          <DialogTitle className="flex-1 font-sans text-lg/5 font-semibold">
            {t('shortcuts.title')}
          </DialogTitle>
          <DialogClose
            aria-label={t('close')}
            className="grid size-11 place-items-center rounded-pill transition-colors duration-150 hover:duration-0 ease-out hover:bg-muted"
          >
            <X aria-hidden className="size-5" />
          </DialogClose>
        </header>
        <DialogDescription className="sr-only">{t('shortcuts.title')}</DialogDescription>
        <div
          className={cn(
            'max-h-[calc(100dvh-14rem)] gap-x-8 overflow-y-auto px-6 pt-1 pb-6',
            three ? 'columns-3' : 'columns-2',
          )}
        >
          {groups.map((group) => (
            <section key={group.name} className="break-inside-avoid pt-4">
              <h3 className="mb-1 font-sans text-footnote/[normal] font-semibold text-muted-foreground">
                {group.name}
              </h3>
              {group.rows.map((row) => (
                <div
                  key={row.label}
                  className="flex min-h-10 items-center justify-between gap-4 shadow-[inset_0_-1px_0_var(--color-muted)]"
                >
                  <span className="text-subhead">{row.label}</span>
                  <kbd className="shrink-0 font-sans text-sm text-muted-foreground">
                    {row.keys.join(' ')}
                  </kbd>
                </div>
              ))}
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function ShortcutsHelp({ children }: { children: ReactNode }) {
  const { t } = useTranslation('common')
  const [open, setOpen] = useState(false)
  const laptop = useMediaQuery(LAPTOP)
  const show = useCallback(() => setOpen(true), [])
  useShortcuts(
    t('shortcuts.app'),
    [{ label: t('shortcuts.show'), combo: { key: '?' }, run: show }],
    { scope: 'app' },
  )
  return (
    <OpenShortcutsContext value={show}>
      {children}
      {laptop ? (
        <ShortcutsCard open={open} onOpenChange={setOpen} />
      ) : (
        <Sheet hung="header" open={open} onOpenChange={setOpen}>
          <SheetContent title={t('shortcuts.title')}>
            <ShortcutsList />
          </SheetContent>
        </Sheet>
      )}
    </OpenShortcutsContext>
  )
}
