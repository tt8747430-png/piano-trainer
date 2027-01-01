import { ArrowUpDown, Cable, History, Menu, type LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ExportRows } from '@/features/files'
import { useMidiSummary } from '@/features/playback'
import { Button, Dialog, Group, Row, Sheet, type MenuItem } from '@piano/ui'
import { useHeldWhile, useKeyName } from '@piano/ui/lib'
import { ModeChoice, type ScoreModes } from './ModeChoice'
import type { PlayerBarTranspose } from './PlaybackSettings'

export type SongAct = MenuItem & { readonly icon: LucideIcon }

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
    | {
        readonly open: boolean
        readonly onOpenChange: (open: boolean) => void
        readonly place: string | null
        readonly onPlace: (place: string | null) => void
      }
    | undefined
}

export interface SongMenuHistory {
  readonly when: string
  readonly held: boolean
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
  acts: readonly SongAct[]
  history: SongMenuHistory | null | undefined
  transpose: PlayerBarTranspose | undefined
  modes: ScoreModes | undefined
  onSheet: (sheet: 'transpose' | 'midi') => void
}) {
  const { t } = useTranslation(['player', 'common', 'songs'])
  const keyName = useKeyName()
  const midi = useMidiSummary()
  const [own, setOwn] = useState(false)
  const [pressed, setPressed] = useState<string | null>(null)
  const page = pressed ?? menu?.place ?? null
  const shownPage = useHeldWhile(page === null, page)
  const fromMenu = useHeldWhile(page === null, pressed !== null)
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
      onClick={() => leave(place.page === undefined ? place.onSelect : () => setPressed(place.key))}
    />
  )
  const shown = [...places, ...more].find((place) => place.key === shownPage)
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
        {modes && (modes.onEdit || modes.mode === 'edit') ? (
          <div className="pb-1">
            <ModeChoice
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
                value: history.held ? t('history.held') : history.when,
                onSelect: () => history.open(),
              })
            : null}
        </Group>
        <Group>
          {files.map((act) => (
            <Row
              key={act.key}
              icon={act.icon}
              title={act.label}
              opens={'items' in act}
              onClick={() => leave('items' in act ? () => setPressed(EXPORT) : act.onSelect)}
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
        open={page !== null}
        onOpenChange={(next) => {
          if (next) return
          if (pressed === null) menu?.onPlace(null)
          else setPressed(null)
        }}
        back={
          fromMenu
            ? {
                onClick: () => {
                  setPressed(null)
                  setOpen(true)
                },
              }
            : undefined
        }
        title={shownPage === EXPORT ? t('songs:export.title') : (shown?.label ?? title)}
      >
        {shown ? shown.page : null}
        {shownPage === EXPORT && exports && 'items' in exports ? (
          <ExportRows items={exports.items} onDone={() => setPressed(null)} />
        ) : null}
      </Dialog>
    </>
  )
}
