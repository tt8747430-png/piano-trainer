import {
  AArrowUp,
  AlignJustify,
  BookOpen,
  ChevronsDown,
  FileText,
  MoveHorizontal,
  PanelBottom,
  Pin,
  type LucideIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  selectScoreView,
  useSettings,
  useSettingsStoreApi,
  type MusicView,
} from '@/entities/settings'
import { setScoreView } from '@/features/preferences'
import { Choice, Group, Row, Stepper } from '@piano/ui'
import {
  formatPercent,
  PAGE_FOLLOWS,
  useLocale,
  type PageFollow,
  type SheetView,
} from '@piano/ui/lib'
import { useSheetLayout, type ScoreRoom } from '../model/use-sheet-layout'
import { useNoteSize } from '../model/use-note-size'
import { DiagramsFields } from './DiagramsFields'
import { GridFields } from './GridFields'
import { LyricsFields } from './LyricsFields'
import { SheetViewFields } from './SheetViewFields'
import { ViewCards } from './ViewCards'

const LAYOUT_ICONS: Readonly<Record<SheetView | 'reflow', LucideIcon>> = {
  page: FileText,
  reflow: AlignJustify,
  panorama: MoveHorizontal,
}

const FOLLOW_ICONS: Readonly<Record<PageFollow, LucideIcon>> = {
  turn: BookOpen,
  scroll: ChevronsDown,
  still: Pin,
}

function LayoutField({ room }: { room: ScoreRoom | undefined }) {
  const { t } = useTranslation('music')
  const { layout, views, onLayout } = useSheetLayout(room)
  const { size, sizes, onSize } = useNoteSize()
  const locale = useLocale()
  const label = t('sheet.layout.label')
  const noteSize = t('sheet.noteSize')
  return (
    <Group title={label} tag="h4" surface="bare">
      <Choice
        label={label}
        value={layout}
        options={views.map((each) => {
          const Icon = LAYOUT_ICONS[each]
          return {
            value: each,
            label: t(`sheet.layout.${each}`),
            icon: <Icon aria-hidden className="size-5" />,
          }
        })}
        onChange={onLayout}
      />
      {layout === 'reflow' ? (
        <Group>
          <Row
            as="static"
            icon={AArrowUp}
            title={noteSize}
            control={
              <Stepper
                label={noteSize}
                value={size}
                values={sizes}
                format={(percent) => formatPercent(locale, percent)}
                onChange={onSize}
              />
            }
          />
        </Group>
      ) : null}
    </Group>
  )
}

function PageFollowField({ room }: { room: ScoreRoom | undefined }) {
  const { t } = useTranslation('music')
  const store = useSettingsStoreApi()
  const follow = useSettings((state) => selectScoreView(state).pageFollow)
  const nextLine = useSettings((state) => selectScoreView(state).nextLine)
  const { layout } = useSheetLayout(room)
  if (layout === 'panorama') return null
  const label = t('sheet.follow.label')
  return (
    <Group title={label} tag="h4" surface="bare">
      <Group>
        <Choice
          look="rows"
          label={label}
          value={follow}
          options={PAGE_FOLLOWS.map((each) => {
            const Icon = FOLLOW_ICONS[each]
            return {
              value: each,
              label: t(`sheet.follow.${each}`),
              detail: t(`sheet.follow.says.${each}`),
              icon: <Icon />,
            }
          })}
          onChange={(pageFollow) => setScoreView(store, { pageFollow })}
        />
      </Group>
      <Group>
        <Row
          as="switch"
          icon={PanelBottom}
          title={t('sheet.follow.nextLine')}
          note={t('sheet.follow.nextLineSays')}
          checked={nextLine}
          onCheckedChange={(on) => setScoreView(store, { nextLine: on })}
        />
      </Group>
    </Group>
  )
}

function ViewOptions({
  view,
  words,
  room,
}: {
  view: MusicView
  words: boolean
  room: ScoreRoom | undefined
}) {
  const { t } = useTranslation('player')
  const noWords = words ? undefined : t('views.noWords')
  switch (view) {
    case 'sheet':
      return (
        <>
          <LayoutField room={room} />
          <PageFollowField room={room} />
          <SheetViewFields />
        </>
      )
    case 'diagrams':
      return <DiagramsFields noWords={noWords} />
    case 'lyrics':
      return <LyricsFields />
    case 'grid':
      return <GridFields />
  }
}

export function ScoreViewSettings({
  view,
  words,
  reasons,
  onPick,
  room,
}: {
  view: MusicView
  words: boolean
  reasons: Partial<Record<MusicView, string>>
  onPick: (view: MusicView) => void
  room?: ScoreRoom
}) {
  return (
    <>
      <ViewCards value={view} reasons={reasons} onChange={onPick} />
      <ViewOptions view={view} words={words} room={room} />
    </>
  )
}
