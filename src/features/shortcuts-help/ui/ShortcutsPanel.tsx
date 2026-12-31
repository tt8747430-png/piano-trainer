import { Keyboard } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, LAPTOP, useListedShortcuts, useMediaQuery } from '@piano/ui/lib'
import { Button, Dialog } from '@piano/ui'
import { ShortcutKeys } from './ShortcutKeys'

const THREE_COLUMNS = 8
const LONG_LIST = 40

function takesThree(groups: readonly { readonly rows: readonly unknown[] }[]): boolean {
  const rows = groups.reduce((sum, group) => sum + group.rows.length, 0)
  const most = Math.max(0, ...groups.map((group) => group.rows.length))
  return rows > THREE_COLUMNS && groups.length >= 3 && most * 2 <= rows
}

export function ShortcutsPanel({
  open,
  onOpenChange,
  keyChooser,
  choosing = false,
  onChoosing,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  keyChooser?: ReactNode
  choosing?: boolean
  onChoosing?: (choosing: boolean) => void
}) {
  const { t } = useTranslation('common')
  const groups = useListedShortcuts()
  const canChoose = useMediaQuery(LAPTOP) && Boolean(keyChooser)
  const three = takesThree(groups)
  const one = groups.length === 1
  const long = groups.reduce((sum, group) => sum + group.rows.length, 0) > LONG_LIST
  if (choosing && canChoose)
    return (
      <Dialog
        open={open}
        onOpenChange={onOpenChange}
        title={t('shortcuts.change')}
        size="tall"
        back={{ label: t('shortcuts.title'), onClick: () => onChoosing?.(false) }}
        dismiss="close"
      >
        {keyChooser}
      </Dialog>
    )
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('shortcuts.title')}
      size={three || long ? 'large' : one ? 'small' : 'medium'}
      dismiss="close"
    >
      {canChoose ? (
        <Button icon={Keyboard} className="self-start" onClick={() => onChoosing?.(true)}>
          {t('shortcuts.change')}
        </Button>
      ) : null}
      <div className={cn('gap-x-8', three ? 'sm:columns-3' : !one && 'sm:columns-2')}>
        {groups.map((group) => (
          <section key={group.name} className="break-inside-avoid pb-6 last:pb-0">
            <h3 className="pb-1 section-label">{group.name}</h3>
            {group.rows.map((row) => (
              <div
                key={row.label}
                className="flex min-h-11 items-center justify-between gap-4 border-b border-border py-2 text-sm last:border-b-0"
              >
                <span className="min-w-2/5">{row.label}</span>
                <ShortcutKeys keys={row.keys} drag={row.drag} />
              </div>
            ))}
          </section>
        ))}
      </div>
    </Dialog>
  )
}
