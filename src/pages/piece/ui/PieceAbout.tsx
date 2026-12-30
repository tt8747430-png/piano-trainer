import { Button } from '@piano/ui'
import { SourceLine } from './SourceLine'
import { Link } from '@tanstack/react-router'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Credits, pieceKey, type Entry, shownCredits } from '@/entities/piece'
import { localText, useScaleName } from '@/shared/i18n'
import { cn, unbroken, useElementSize, useLocale } from '@piano/ui/lib'
import { createVisitState } from '@/shared/lib'
import { keyScale, noteParam } from '@piano/music'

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
  const locale = useLocale()
  return entry.note ? <FoldedText text={localText(entry.note, locale)} /> : null
}

function FoldedText({ text }: { text: string }) {
  const { t } = useTranslation('piece')
  const [open, setOpen] = useOpened('about', false)
  const paragraph = useRef<HTMLParagraphElement>(null)
  const { width } = useElementSize(paragraph)
  const [cut, setCut] = useState(false)
  useLayoutEffect(() => {
    const shown = paragraph.current
    if (shown) setCut(shown.scrollHeight > shown.clientHeight)
  }, [text, width, open])
  return (
    <div className="-mt-2 flex max-w-prose flex-col items-start gap-1 print:hidden">
      <p
        ref={paragraph}
        className={cn('text-pretty text-muted-foreground', !open && 'line-clamp-2')}
      >
        {unbroken(text)}
      </p>
      {cut ? (
        <Button tone="link" onClick={() => setOpen(true)}>
          {t('aboutMore')}
        </Button>
      ) : null}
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
      className="before:absolute before:inset-x-0 before:inset-y-0 before:rounded-control focus-visible:rounded-inner pointer-coarse:before:-inset-y-1.5"
    >
      {children}
    </Link>
  )
}
