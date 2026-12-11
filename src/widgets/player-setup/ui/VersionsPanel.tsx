import { Check, MoreHorizontal, Plus } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, LAPTOP, useMediaQuery } from '@/shared/lib'
import { ActionMenu, NewSheet } from '@/shared/ui'

export interface VersionRow {
  readonly id: string
  readonly name: string
  readonly sub: string
  readonly builtIn: boolean
}

const ROW =
  'flex min-h-13 w-full cursor-pointer items-center gap-4 py-1 ps-3 pe-1 text-start text-foreground'

function Slot({ children }: { children?: ReactNode }) {
  return (
    <span aria-hidden className="flex w-6 flex-none justify-center text-foreground">
      {children}
    </span>
  )
}

export function VersionsPanel({
  rows,
  current,
  opens,
  maxName,
  onPick,
  onNew,
  onRename,
  onSetDefault,
  onDelete,
}: {
  rows: readonly VersionRow[]
  current: string
  opens: string
  maxName: number
  onPick: (id: string) => void
  onNew: () => void
  onRename: (id: string, name: string) => boolean
  onSetDefault: (id: string) => void
  onDelete: (id: string) => void
}) {
  const { t } = useTranslation('player')
  const [renaming, setRenaming] = useState<{ id: string; name: string } | null>(null)
  const laptop = useMediaQuery(LAPTOP)
  const rowLook = cn(ROW, laptop ? 'text-[0.9375rem]' : 'text-base')
  return (
    <>
      <div
        role="radiogroup"
        aria-label={t('rail.versions')}
        className="flex flex-col rounded-control bg-card ring-1 ring-border"
      >
        {rows.map((row, place) => {
          const on = row.id === current
          return (
            <div
              key={row.id}
              className={cn(
                'flex items-center',
                place > 0 && 'shadow-[inset_0_1px_0_var(--color-border)]',
              )}
            >
              <button
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => onPick(row.id)}
                className={cn(rowLook, 'min-w-0 flex-1 pe-0')}
              >
                <Slot>{on ? <Check className="size-4" /> : null}</Slot>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={on ? 'truncate font-semibold' : 'truncate'}>{row.name}</span>
                  <span className="text-[0.8125rem] text-muted-foreground">{row.sub}</span>
                </span>
                {row.id === opens ? (
                  <span className="flex-none text-[0.8125rem] text-muted-foreground">
                    {t('versions.default')}
                  </span>
                ) : null}
              </button>
              <ActionMenu
                label={row.name}
                align="end"
                trigger={<MoreHorizontal aria-hidden className="size-5" />}
                render={
                  <button
                    type="button"
                    aria-label={t('versions.more', { name: row.name })}
                    className="me-1 grid size-11 flex-none cursor-pointer place-items-center rounded-pill text-muted-foreground hover:bg-muted"
                  />
                }
                actions={[
                  {
                    key: 'rename',
                    label: t('versions.rename'),
                    onSelect: () => setRenaming({ id: row.id, name: row.name }),
                  },
                  {
                    key: 'default',
                    label: t('versions.setDefault'),
                    hidden: row.id === opens,
                    onSelect: () => onSetDefault(row.id),
                  },
                  {
                    key: 'delete',
                    label: t('versions.delete'),
                    destructive: true,
                    hidden: row.builtIn,
                    onSelect: () => onDelete(row.id),
                  },
                ]}
              />
            </div>
          )
        })}
        <button
          type="button"
          onClick={onNew}
          className={cn(
            rowLook,
            laptop ? 'min-h-11' : 'min-h-12',
            'shadow-[inset_0_1px_0_var(--color-border)]',
          )}
        >
          <Slot>
            <Plus className="size-4" />
          </Slot>
          <span className="flex-1">{t('versions.new')}</span>
        </button>
      </div>
      <NewSheet
        open={renaming !== null}
        onOpenChange={(next) => (next ? null : setRenaming(null))}
        title={t('versions.renameTitle')}
        nameLabel={t('versions.name')}
        name={renaming?.name ?? ''}
        maxLength={maxName}
        onName={(name) => setRenaming((was) => (was ? { ...was, name } : was))}
        createLabel={t('versions.save')}
        onCreate={() => {
          if (renaming && onRename(renaming.id, renaming.name)) setRenaming(null)
        }}
      />
    </>
  )
}
