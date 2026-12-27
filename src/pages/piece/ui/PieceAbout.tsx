import { SourceLine } from './SourceLine'
import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Credits, pieceKey, type Entry, shownCredits } from '@/entities/piece'
import { localText, useLocale, useScaleName } from '@/shared/i18n'
import { cn } from '@piano/ui/lib'
import { createVisitState } from '@/shared/lib'
import { keyScale, noteParam } from '@/shared/lib/music'
import { Button } from '@piano/ui/primitives/button'

const useOpened = createVisitState<boolean>()

export function PieceCredits({ entry }: { entry: Entry }) {
  if (!entry.credits && !entry.source) return null
  return (
    <div className="-mt-3 flex flex-col gap-1 text-muted-foreground">
      {shownCredits(entry).length > 0 ? <Credits credits={shownCredits(entry)} /> : null}
      {entry.source ? <SourceLine source={entry.source} /> : null}
    </div>
  )
}

export function PieceAbout({ entry }: { entry: Entry }) {
  const { t } = useTranslation('piece')
  const locale = useLocale()
  const [open, setOpen] = useOpened('about', false)
  if (!entry.note) return null
  const text = localText(entry.note, locale)
  return (
    <div className="-mt-2 flex max-w-prose flex-col items-start gap-1 print:hidden">
      <p className={cn('text-pretty text-muted-foreground', !open && 'line-clamp-2')}>{text}</p>
      {open ? null : (
        <Button
          variant="link"
          className="h-auto min-h-11 min-w-11 justify-start px-0"
          onClick={() => setOpen(true)}
        >
          {t('aboutMore')}
        </Button>
      )}
    </div>
  )
}

export function ScaleLink({ entry, children }: { entry: Entry; children: ReactNode }) {
  const { t } = useTranslation('piece')
  const scaleName = useScaleName()
  const key = pieceKey(entry)
  return (
    <Link
      aria-label={t('scaleOf', { scale: scaleName(key.tonic, keyScale(key)) })}
      to="/practice/scales"
      search={{ root: noteParam(key.tonic), kind: keyScale(key) }}
      className="before:absolute before:inset-x-0 before:inset-y-0 before:rounded-pill focus-visible:rounded-mark pointer-coarse:before:-inset-y-1.5"
    >
      {children}
    </Link>
  )
}
