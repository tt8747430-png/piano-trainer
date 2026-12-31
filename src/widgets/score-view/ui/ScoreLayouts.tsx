import { X } from 'lucide-react'
import { useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  openTabs,
  playersOf,
  viewRefs,
  useViewGroups,
  type LaidOut,
  type LayoutFormat,
  type LayoutRef,
  type VoicesShown,
} from '@/entities/piece'
import { LANDSCAPE_PHONE, LAPTOP, useMediaQuery, useElementSize } from '@piano/ui/lib'
import type { NotationLayout } from '@piano/music/notation'
import { Button, ButtonPlaceContext, Picker } from '@piano/ui'
import { LayoutTabs, type KeptTabs } from './LayoutTabs'
import { useLaidOut } from './use-laid-out'

export interface SheetLayouts {
  readonly music: LaidOut
  readonly voices?: VoicesShown | undefined
  readonly main: LayoutRef
  readonly tabs?: KeptTabs | undefined
  readonly beside: LayoutRef | undefined
  readonly onBeside: (ref: LayoutRef | undefined) => void
  readonly onNew?: (() => void) | undefined
  readonly galley?: ReactNode
}

type Sheet = (
  format: LayoutFormat | undefined,
  laidOut: NotationLayout,
  layout: LayoutRef,
) => ReactNode

function Beside({
  layouts,
  beside,
  sheet,
}: {
  layouts: SheetLayouts
  beside: LayoutRef
  sheet: Sheet
}) {
  const { t } = useTranslation('player')
  const groups = useViewGroups(layouts.music, layouts.voices, layouts.main)
  const laid = useLaidOut(layouts.music, beside)
  return (
    <section
      aria-label={t('parts.besideHead')}
      className="flex h-full w-1/2 max-w-140 min-w-0 shrink-0 flex-col bg-muted line-s"
    >
      <header className="flex h-11 shrink-0 items-center justify-between gap-2 px-1 line-b">
        <ButtonPlaceContext value="tools">
          <Picker
            look="quiet"
            label={t('parts.beside')}
            value={beside}
            groups={groups}
            onChange={layouts.onBeside}
          />
          <Button
            tone="ghost"
            label={t('parts.closeBeside')}
            icon={X}
            onClick={() => layouts.onBeside(undefined)}
          />
        </ButtonPlaceContext>
      </header>
      <div className="relative min-h-0 flex-1">{sheet(laid.format, laid.laidOut, beside)}</div>
    </section>
  )
}

const WHOLE: NotationLayout = {}
const BESIDE_ROOM = 480

export function ScoreLayouts({
  layouts,
  format,
  sheet,
}: {
  layouts: SheetLayouts | undefined
  format: LayoutFormat | undefined
  sheet: Sheet
}) {
  return layouts ? <Laid layouts={layouts} sheet={sheet} /> : sheet(format, WHOLE, 'score')
}

function Laid({ layouts, sheet }: { layouts: SheetLayouts; sheet: Sheet }) {
  const laptop = useMediaQuery(LAPTOP)
  const onSide = useMediaQuery(LANDSCAPE_PHONE)
  const room = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(room)
  const main = useLaidOut(layouts.music, layouts.main)
  const { beside, music, voices } = layouts
  const mainSheet = layouts.galley ?? sheet(main.format, main.laidOut, layouts.main)
  const choosing =
    (playersOf(music).length > 1 && !onSide) ||
    openTabs(layouts.tabs?.saved ?? [], viewRefs(music, voices), layouts.main).length > 1
  const tabs = choosing ? layouts.tabs : undefined
  if (!tabs && !(beside && laptop)) return mainSheet
  return (
    <div ref={room} className="flex h-full min-h-0">
      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col">
        {tabs ? (
          <LayoutTabs
            music={music}
            voices={voices}
            shown={layouts.main}
            tabs={tabs}
            roomBeside={width >= BESIDE_ROOM}
            beside={beside}
            onBeside={layouts.onBeside}
            onNew={layouts.onNew}
          />
        ) : null}
        <div className="relative min-h-0 flex-1">{mainSheet}</div>
      </div>
      {beside && laptop && width >= BESIDE_ROOM ? (
        <Beside layouts={layouts} beside={beside} sheet={sheet} />
      ) : null}
    </div>
  )
}
