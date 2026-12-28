import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Check, FileUp, MoreHorizontal, Plus } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { ActionMenu, Group, NewSheet, Row } from '@piano/ui'

export interface VersionRow {
  readonly id: string
  readonly name: string
  readonly sub: string
  readonly builtIn: boolean
  readonly edited?: boolean
  readonly changed?: readonly number[]
}

export interface ChangedMarking {
  readonly shown: boolean
  readonly onShown: (shown: boolean) => void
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
  onImport,
  onRename,
  onSetDefault,
  onDelete,
  onRestore,
  marking,
}: {
  rows: readonly VersionRow[]
  current: string
  opens: string
  maxName: number
  onPick: (id: string) => void
  onNew: () => void
  onImport: () => void
  onRename: (id: string, name: string) => boolean
  onSetDefault: (id: string) => void
  onDelete: (id: string) => void
  onRestore: (id: string) => void
  marking?: ChangedMarking | undefined
}) {
  const { t } = useTranslation('player')
  const [renaming, setRenaming] = useState<{ id: string; name: string } | null>(null)
  const laptop = useMediaQuery(LAPTOP)
  const changed = rows.find((row) => row.id === current)?.changed ?? []
  const rowLook = cn(ROW, laptop ? 'text-subhead' : 'text-base')
  return (
    <>
      <p className="text-subhead text-muted-foreground">{t('versions.about')}</p>
      <RadioGroup
        aria-label={t('rail.versions')}
        value={current}
        onValueChange={(next) => {
          const row = rows.find((each) => each.id === next)
          if (row && row.id !== current) onPick(row.id)
        }}
        className="flex flex-col rounded-control bg-card ring-1 ring-border"
      >
        {rows.map((row, place) => {
          const on = row.id === current
          return (
            <div key={row.id} className={cn('flex items-center', place > 0 && 'line-t')}>
              <Radio.Root value={row.id} className={cn(rowLook, 'min-w-0 flex-1 pe-0')}>
                <Slot>{on ? <Check className="size-4" /> : null}</Slot>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={on ? 'truncate font-semibold' : 'truncate'}>{row.name}</span>
                  <span className="text-footnote text-muted-foreground">{row.sub}</span>
                </span>
                {row.id === opens ? (
                  <span className="flex-none text-footnote text-muted-foreground">
                    {t('versions.default')}
                  </span>
                ) : null}
              </Radio.Root>
              <ActionMenu
                label={row.name}
                align="end"
                trigger={<MoreHorizontal aria-hidden className="size-5" />}
                render={
                  <button
                    type="button"
                    aria-label={t('versions.more', { name: row.name })}
                    className="me-1 grid size-11 flex-none cursor-pointer place-items-center rounded-control text-muted-foreground hover:bg-muted"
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
                    key: 'restore',
                    label: t('versions.restore'),
                    hidden: row.edited !== true,
                    onSelect: () => onRestore(row.id),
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
          className={cn(rowLook, laptop ? 'min-h-11' : 'min-h-12', 'line-t')}
        >
          <Slot>
            <Plus className="size-4" />
          </Slot>
          <span className="flex-1">{t('versions.new')}</span>
        </button>
        <button
          type="button"
          onClick={onImport}
          className={cn(rowLook, laptop ? 'min-h-11' : 'min-h-12', 'line-t')}
        >
          <Slot>
            <FileUp className="size-4" />
          </Slot>
          <span className="flex-1">{t('versions.importFile')}</span>
        </button>
      </RadioGroup>
      {marking && changed.length > 0 ? (
        <Group className="mt-4">
          <Row
            as="switch"
            title={t('versions.showChanged')}
            checked={marking.shown}
            onCheckedChange={marking.onShown}
          />
        </Group>
      ) : null}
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
