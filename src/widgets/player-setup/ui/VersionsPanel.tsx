import { FileUp, Hand, Plus, TextCursorInput, Pin, RotateCcw, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ActionMenu, Choice, Group, Row, askName } from '@piano/ui'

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
  const changed = rows.find((row) => row.id === current)?.changed ?? []
  return (
    <>
      <div className="flex flex-col gap-2">
        <Group>
          <Choice
            look="rows"
            label={t('rail.versions')}
            value={current}
            options={rows.map((row) => ({
              value: row.id,
              label: row.name,
              detail: row.id === opens ? `${row.sub} · ${t('versions.default')}` : row.sub,
            }))}
            onChange={onPick}
            controls={({ value }) => {
              const row = rows.find((each) => each.id === value)
              return row ? (
                <ActionMenu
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
              ) : null
            }}
          />
        </Group>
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
