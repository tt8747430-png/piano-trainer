import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  playersOf,
  useViewGroups,
  type LaidOut,
  type LayoutFormat,
  type LayoutRef,
  type VoicesShown,
} from '@/entities/piece'
import { LAPTOP, useMediaQuery } from '@/shared/lib'
import type { NotationLayout } from '@/shared/lib/notation'
import { Picker } from '@/shared/ui'
import { LayoutTabs } from './LayoutTabs'
import { useLaidOut } from './use-laid-out'

export interface SheetLayouts {
  readonly music: LaidOut
  readonly voices?: VoicesShown | undefined
  readonly main: LayoutRef
  readonly onMain?: ((ref: LayoutRef) => void) | undefined
  readonly beside: LayoutRef | undefined
  readonly onBeside: (ref: LayoutRef | undefined) => void
  readonly galley?: ReactNode
}

type Sheet = (format: LayoutFormat | undefined, laidOut: NotationLayout) => ReactNode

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
      className="flex h-full w-140 min-w-0 shrink-0 flex-col bg-muted shadow-[inset_1px_0_0_var(--color-border)]"
    >
      <header className="flex h-13 shrink-0 items-center gap-2 ps-4 pe-2 shadow-[inset_0_-1px_0_var(--color-border)]">
        <Picker
          look="bare"
          label={t('parts.beside')}
          value={beside}
          groups={groups}
          onChange={layouts.onBeside}
        />
        <span className="min-w-0 flex-1 text-footnote text-muted-foreground">
          {t('parts.besideHead')}
        </span>
        <button
          type="button"
          aria-label={t('parts.closeBeside')}
          title={t('parts.closeBeside')}
          onClick={() => layouts.onBeside(undefined)}
          className="grid size-10 cursor-pointer place-items-center rounded-pill hover:bg-foreground/[0.06]"
        >
          <X aria-hidden className="size-5" />
        </button>
      </header>
      <div className="relative min-h-0 flex-1">{sheet(laid.format, laid.laidOut)}</div>
    </section>
  )
}

const WHOLE: NotationLayout = {}

export function LaidSheets({
  layouts,
  format,
  sheet,
}: {
  layouts: SheetLayouts | undefined
  format: LayoutFormat | undefined
  sheet: Sheet
}) {
  return layouts ? <Laid layouts={layouts} sheet={sheet} /> : sheet(format, WHOLE)
}

function Laid({ layouts, sheet }: { layouts: SheetLayouts; sheet: Sheet }) {
  const laptop = useMediaQuery(LAPTOP)
  const main = useLaidOut(layouts.music, layouts.main)
  const { beside, onMain, music, voices } = layouts
  const mainSheet = layouts.galley ?? sheet(main.format, main.laidOut)
  const tabs = onMain && (layouts.main !== 'score' || playersOf(music).length > 1)
  if (!tabs && !(beside && laptop)) return mainSheet
  return (
    <div className="flex h-full min-h-0">
      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col">
        {tabs ? (
          <LayoutTabs music={music} voices={voices} shown={layouts.main} onShow={onMain} />
        ) : null}
        <div className="relative min-h-0 flex-1">{mainSheet}</div>
      </div>
      {beside && laptop ? <Beside layouts={layouts} beside={beside} sheet={sheet} /> : null}
    </div>
  )
}
