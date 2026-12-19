import { X } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  layoutOf,
  notationLayoutOf,
  useLayoutGroups,
  useLayoutNames,
  useLayoutWords,
  type LaidOut,
  type LayoutFormat,
  type LayoutRef,
} from '@/entities/piece'
import { LAPTOP, useMediaQuery } from '@/shared/lib'
import type { NotationLayout } from '@/shared/lib/notation'
import { Picker, Choice } from '@/shared/ui'

export interface SheetLayouts {
  readonly music: LaidOut
  readonly main: LayoutRef
  readonly beside: LayoutRef | undefined
  readonly onBeside: (ref: LayoutRef | undefined) => void
  readonly galley?: ReactNode
}

type Sheet = (format: LayoutFormat | undefined, laidOut: NotationLayout) => ReactNode

function useLaid(music: LaidOut, ref: LayoutRef) {
  const words = useLayoutWords()
  return useMemo(() => {
    const resolved = layoutOf(music, ref)
    return { format: resolved.format, laidOut: notationLayoutOf(resolved, words) }
  }, [music, ref, words])
}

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
  const groups = useLayoutGroups(layouts.music, layouts.main)
  const laid = useLaid(layouts.music, beside)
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
  const { t } = useTranslation('player')
  const laptop = useMediaQuery(LAPTOP)
  const nameOf = useLayoutNames(layouts.music)
  const main = useLaid(layouts.music, layouts.main)
  const [tab, setTab] = useState<'main' | 'beside'>('main')
  const { beside } = layouts
  const mainSheet = layouts.galley ?? sheet(main.format, main.laidOut)
  if (!beside) return mainSheet
  if (laptop)
    return (
      <div className="flex h-full min-h-0">
        <div className="relative h-full min-h-0 min-w-0 flex-1">{mainSheet}</div>
        <Beside layouts={layouts} beside={beside} sheet={sheet} />
      </div>
    )
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="mx-4 mt-2 shrink-0">
        <Choice
          label={t('parts.layouts')}
          value={tab}
          options={[
            { value: 'main', label: nameOf(layouts.main) },
            { value: 'beside', label: nameOf(beside) },
          ]}
          onChange={setTab}
        />
      </div>
      {tab === 'main' ? (
        <div className="relative min-h-0 flex-1">{mainSheet}</div>
      ) : (
        <BesideTab layouts={layouts} beside={beside} sheet={sheet} />
      )}
    </div>
  )
}

function BesideTab({
  layouts,
  beside,
  sheet,
}: {
  layouts: SheetLayouts
  beside: LayoutRef
  sheet: Sheet
}) {
  const laid = useLaid(layouts.music, beside)
  return <div className="relative min-h-0 flex-1">{sheet(laid.format, laid.laidOut)}</div>
}
