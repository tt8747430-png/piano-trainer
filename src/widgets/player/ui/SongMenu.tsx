import { PlayerModeTabs, type ScoreMode } from '@piano/ui/music'
import { ArrowUpDown, Cable, History, Menu, type LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useMidiSummary } from '@/features/playback'
import { Button, Dialog, Group, Row, Sheet, type MenuItem } from '@piano/ui'
import { useKeyName } from '@piano/ui/lib'
import { fileIcon } from './file-icons'
import type { PlayerBarTranspose } from './PlaybackSettings'

export interface SongMenuPlace {
  readonly key: string
  readonly icon: LucideIcon
  readonly label: string
  readonly value?: string | undefined
  readonly page?: ReactNode
  readonly onSelect?: () => void
  readonly opens?: boolean
  readonly destructive?: boolean
}

export interface SongMenuRows {
  readonly saveState?: ReactNode
  readonly places?: readonly SongMenuPlace[]
  readonly more?: readonly SongMenuPlace[]
  readonly last?: readonly (readonly SongMenuPlace[])[]
  readonly menu?:
    { readonly open: boolean; readonly onOpenChange: (open: boolean) => void } | undefined
}

export interface SongMenuHistory {
  readonly when: string
  readonly layer: ReactNode
  open(): void
}

const EXPORT = 'export'

export function SongMenu({
  title,
  rows: { saveState, places = [], more = [], last = [], menu },
  acts,
  history,
  transpose,
  modes,
  onSheet,
}: {
  title: string
  rows: SongMenuRows
  acts: readonly MenuItem[]
  history: SongMenuHistory | null | undefined
  transpose: PlayerBarTranspose | undefined
  modes: {
    readonly mode: ScoreMode
    readonly waiting: string | undefined
    readonly onPractice: () => void
    readonly onEdit: (() => void) | undefined
  }
  onSheet: (sheet: 'transpose' | 'midi') => void
}) {
  const { t } = useTranslation(['player', 'common', 'songs'])
  const keyName = useKeyName()
  const midi = useMidiSummary()
  const [own, setOwn] = useState(false)
  const [page, setPage] = useState<string | null>(null)
  const open = menu ? menu.open : own
  const setOpen = menu ? menu.onOpenChange : setOwn
  const leave = (then: (() => void) | undefined) => {
    setOpen(false)
    then?.()
  }
  const row = (place: SongMenuPlace) => (
    <Row
      key={place.key}
      icon={place.icon}
      title={place.label}
      value={place.value}
      opens={place.page !== undefined || place.opens === true}
      tone={place.destructive ? 'destructive' : 'default'}
      onClick={() => leave(place.page === undefined ? place.onSelect : () => setPage(place.key))}
    />
  )
  const shown = [...places, ...more].find((place) => place.key === page)
  const files = acts.filter((act) => act.group === 'file')
  const exports = files.find((act) => 'items' in act)
  return (
    <>
      <Sheet
        open={open}
        onOpenChange={setOpen}
        title={title}
        aside="end"
        button={<Button icon={Menu} label={t('common:menu')} />}
      >
        {saveState ? (
          <p className="-mt-1 px-3 text-center text-sm text-muted-foreground">{saveState}</p>
        ) : null}
        {modes.onEdit || modes.mode === 'edit' ? (
          <div className="px-1 pb-1">
            <PlayerModeTabs
              wide
              mode={modes.mode}
              waiting={modes.waiting}
              onPractice={() => leave(modes.onPractice)}
              onEdit={modes.onEdit && (() => leave(modes.onEdit))}
            />
          </div>
        ) : null}
        <Group>
          {places.map(row)}
          {transpose ? (
            <Row
              opens
              icon={ArrowUpDown}
              title={t('playerBar.transpose')}
              value={keyName(transpose.landing)}
              onClick={() => leave(() => onSheet('transpose'))}
            />
          ) : null}
          <Row
            opens
            icon={Cable}
            title={t('common:midi.label')}
            value={midi}
            onClick={() => leave(() => onSheet('midi'))}
          />
          {more.map(row)}
          {history
            ? row({
                key: 'history',
                icon: History,
                label: t('history.title'),
                value: history.when,
                onSelect: () => history.open(),
              })
            : null}
        </Group>
        <Group>
          {files.map((act) => (
            <Row
              key={act.key}
              icon={fileIcon(act.key)}
              title={act.label}
              opens={'items' in act}
              onClick={() => leave('items' in act ? () => setPage(EXPORT) : act.onSelect)}
            />
          ))}
        </Group>
        {last
          .filter((group) => group.length > 0)
          .map((group) => (
            <Group key={group[0]?.key}>{group.map(row)}</Group>
          ))}
      </Sheet>
      <Dialog
        phone="page"
        open={page !== null}
        onOpenChange={(next) => {
          if (next) return
          setPage(null)
          setOpen(true)
        }}
        title={shown ? shown.label : t('songs:export.title')}
      >
        {shown ? shown.page : null}
        {page === EXPORT && exports && 'items' in exports ? (
          <Group label={t('songs:export.title')}>
            {exports.items.map((item) => (
              <Row
                key={item.key}
                title={item.label}
                onClick={() => {
                  setPage(null)
                  item.onSelect()
                }}
              />
            ))}
          </Group>
        ) : null}
      </Dialog>
    </>
  )
}
