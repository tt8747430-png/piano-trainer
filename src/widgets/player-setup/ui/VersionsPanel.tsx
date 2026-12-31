import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Check, FileUp, Hand, Plus, TextCursorInput, Pin, RotateCcw, Trash2 } from 'lucide-react'
import { type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { ButtonPlaceContext, ActionMenu, Group, Row, askName } from '@piano/ui'

export interface VersionRow {
  readonly id: string
  readonly name: string
  readonly sub: string
  readonly builtIn: boolean
  readonly edited?: boolean
  readonly changed?: readonly number[]
}

export interface HandReachSaid {
  readonly count: number
  readonly bar: number
}

export interface ChangedMarking {
  readonly shown: boolean
  readonly onShown: (shown: boolean) => void
}

const ROW = 'flex min-h-13 w-full cursor-pointer items-center gap-3 py-1 ps-3 pe-1 text-start'

function Slot({ children }: { children?: ReactNode }) {
  return (
    <span aria-hidden className="flex w-6 flex-none justify-center">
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
  reach = null,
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
  reach?: HandReachSaid | null
}) {
  const { t } = useTranslation('player')
  const rename = (row: VersionRow) =>
    askName({
      title: t('versions.renameTitle'),
      label: t('versions.name'),
      action: t('versions.save'),
      maxLength: maxName,
      start: row.name,
      save: (name) => {
        onRename(row.id, name)
        return null
      },
    })
  const laptop = useMediaQuery(LAPTOP)
  const changed = rows.find((row) => row.id === current)?.changed ?? []
  const rowLook = cn(ROW, laptop ? 'text-sm' : 'text-base')
  return (
    <>
      <div className="flex flex-col gap-2">
        <RadioGroup
          aria-label={t('rail.versions')}
          value={current}
          onValueChange={(next) => {
            const row = rows.find((each) => each.id === next)
            if (row && row.id !== current) onPick(row.id)
          }}
          className="flex flex-col card"
        >
          {rows.map((row, place) => {
            const on = row.id === current
            return (
              <div
                key={row.id}
                className={cn(
                  'flex items-center reacts-with-main first:rounded-t-card last:rounded-b-card',
                  on && 'chosen-row',
                  place > 0 && 'line-t',
                )}
              >
                <Radio.Root
                  data-slot="row-main"
                  value={row.id}
                  className={cn(rowLook, 'min-w-0 flex-1 pe-0')}
                >
                  <Slot>{on ? <Check className="size-4" /> : null}</Slot>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate">{row.name}</span>
                    <span className={cn('text-sm', !on && 'text-muted-foreground')}>
                      {row.id === opens ? `${row.sub} · ${t('versions.default')}` : row.sub}
                    </span>
                  </span>
                </Radio.Root>
                <ButtonPlaceContext value="row">
                  <ActionMenu
                    className="me-1"
                    label={t('versions.more', { name: row.name })}
                    actions={[
                      {
                        key: 'rename',
                        label: t('versions.rename'),
                        icon: TextCursorInput,
                        onSelect: () => rename(row),
                      },
                      {
                        key: 'default',
                        label: t('versions.setDefault'),
                        icon: Pin,
                        unavailable: row.id === opens ? t('versions.isDefault') : undefined,
                        onSelect: () => onSetDefault(row.id),
                      },
                      {
                        key: 'restore',
                        label: t('versions.restore'),
                        icon: RotateCcw,
                        hidden: row.edited !== true,
                        onSelect: () => onRestore(row.id),
                      },
                      {
                        key: 'delete',
                        label: t('versions.delete'),
                        icon: Trash2,
                        destructive: true,
                        hidden: row.builtIn,
                        onSelect: () => onDelete(row.id),
                      },
                    ]}
                  />
                </ButtonPlaceContext>
              </div>
            )
          })}
        </RadioGroup>
        {reach ? (
          <p className="flex gap-2 px-3 text-sm text-pretty text-muted-foreground">
            <Hand aria-hidden className="mt-1 size-4 shrink-0" />
            {reach.count === 0
              ? t('versions.reachAll')
              : t('versions.reach', { count: reach.count, bar: reach.bar })}
          </p>
        ) : null}
      </div>
      <Group
        className="mt-2"
        footnote={rows.length === 1 && !rows[0]?.edited ? t('versions.about') : undefined}
      >
        <Row tone="link" icon={Plus} title={t('versions.new')} onClick={onNew} />
        <Row tone="link" icon={FileUp} title={t('versions.importFile')} onClick={onImport} />
      </Group>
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
    </>
  )
}
