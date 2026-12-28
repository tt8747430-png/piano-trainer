import { useTranslation } from 'react-i18next'
import { cn, useListedShortcuts } from '@piano/ui/lib'
import { AdaptiveDialog } from '@piano/ui'
import { Kbd, KbdGroup } from '@piano/ui/primitives/kbd'

const THREE_COLUMNS = 8

function takesThree(groups: readonly { readonly rows: readonly unknown[] }[]): boolean {
  const rows = groups.reduce((sum, group) => sum + group.rows.length, 0)
  const most = Math.max(0, ...groups.map((group) => group.rows.length))
  return rows > THREE_COLUMNS && groups.length >= 3 && most * 2 <= rows
}

export function ShortcutsPanel({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { t } = useTranslation('common')
  const groups = useListedShortcuts()
  const three = takesThree(groups)
  return (
    <AdaptiveDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('shortcuts.title')}
      size={three ? 'large' : 'medium'}
      dismiss="close"
    >
      <div className={cn('gap-x-8', three ? 'sm:columns-3' : 'sm:columns-2')}>
        {groups.map((group) => (
          <section key={group.name} className="break-inside-avoid pb-6 last:pb-0">
            <h3 className="pb-1 text-sm font-semibold text-muted-foreground">{group.name}</h3>
            {group.rows.map((row) => (
              <div
                key={row.label}
                className="flex min-h-11 items-center justify-between gap-4 border-b border-border py-2 text-sm last:border-b-0"
              >
                <span>{row.label}</span>
                <KbdGroup className="shrink-0">
                  {row.keys.map((key, index) => (
                    <Kbd key={`${index}:${key}`}>{key}</Kbd>
                  ))}
                </KbdGroup>
              </div>
            ))}
          </section>
        ))}
      </div>
    </AdaptiveDialog>
  )
}
