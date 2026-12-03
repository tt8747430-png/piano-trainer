import { Check, MoreHorizontal, Plus } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ActionMenu, NewSheet } from '@/shared/ui'

/** One of a song's versions as the panel lists it. */
export interface VersionRow {
  readonly id: string
  readonly name: string
  /** What it is, under its name: as written, its level, with accompaniment. */
  readonly sub: string
  /** One every song offers: renamed, never deleted. */
  readonly builtIn: boolean
}

/** A row of the card (the board's `_VPROW`): 52 at least, 12 in, its slot and words 16 apart, 15. */
const ROW =
  'flex min-h-13 w-full cursor-pointer items-center gap-4 py-1 ps-3 pe-1 text-start text-[0.9375rem] text-foreground'

/** The 24 slot a row's mark stands in (the board's `_VSLOT`), on a settings row's column. */
function Slot({ children }: { children?: ReactNode }) {
  return (
    <span aria-hidden className="flex w-6 flex-none justify-center text-foreground">
      {children}
    </span>
  )
}

/**
 * The song's versions, as the board's Versions panel (R74, VERPANEL; Flat's version list): one card
 * of radio rows, the open one checked at a 24 slot and named in semibold over its line, Default at
 * the end of the one the song opens on, its ··· at the right holding Rename…, Set as default and,
 * for a version the learner made, Delete version last in red; then + New version, a copy of the open
 * one. Rename is the app's one form, its name and Save.
 */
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
              className={
                place > 0 ? 'flex items-center border-t border-border' : 'flex items-center'
              }
            >
              <button
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => onPick(row.id)}
                className={`${ROW} min-w-0 flex-1 pe-0`}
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
        <button type="button" onClick={onNew} className={`${ROW} min-h-11 border-t border-border`}>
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
