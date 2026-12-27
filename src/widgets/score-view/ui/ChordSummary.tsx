import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNoteSpelling } from '@/shared/i18n'
import type { DiagramChord } from '@/features/playback'
import { cn, elementIn } from '@piano/ui/lib'
import { useScrollMotion } from '@/shared/lib'
import { printedSymbol } from '@/shared/lib/music'
import { LeadSymbol, MiniKeys, RaisedSymbol } from '@/shared/ui'
import { ChordDiagram } from './ChordDiagram'
import { ChordSheet } from './ChordSheet'

export function ChordSummary({
  chords,
  sounding,
  onChord,
}: {
  chords: readonly DiagramChord[]
  sounding?: string | null
  onChord?: (symbol: string) => void
}) {
  const { t } = useTranslation('music')
  const spell = useNoteSpelling()
  const [shown, setShown] = useState<{ symbol: string; open: boolean } | null>(null)
  const chord = shown ? chords.find(({ symbol }) => symbol === shown.symbol) : undefined
  const row = useRef<HTMLUListElement>(null)
  const motion = useScrollMotion()
  const follows = sounding !== undefined
  useEffect(() => {
    const list = row.current
    const now = elementIn(list, '[aria-current]', HTMLElement)
    if (!list || !now) return
    const left = now.offsetLeft
    const right = left + now.offsetWidth
    if (left >= list.scrollLeft && right <= list.scrollLeft + list.clientWidth) return
    list.scrollTo({
      left: Math.max(0, left - (list.clientWidth - now.offsetWidth) / 2),
      behavior: motion,
    })
  }, [sounding, motion])
  if (chords.length === 0) return null
  return (
    <>
      <ul
        ref={row}
        aria-label={t('chordSummary')}
        className={cn(
          'relative flex overflow-x-auto overscroll-x-contain scrollbar-none',
          follows
            ? 'gap-4'
            : '-mx-4 gap-2 px-4 sm:mx-0 sm:flex-wrap sm:px-0 lg:grid lg:grid-cols-6 lg:overflow-visible',
        )}
      >
        {chords.map((each) => {
          const now = each.symbol === sounding
          return (
            <li key={each.symbol} className="shrink-0 lg:min-w-0">
              <button
                type="button"
                aria-current={now ? 'true' : undefined}
                aria-label={
                  follows
                    ? undefined
                    : t('chordDiagram', {
                        symbol: printedSymbol(each.symbol),
                        notes: each.notes.map(spell).join(' '),
                      })
                }
                onClick={() =>
                  onChord ? onChord(each.symbol) : setShown({ symbol: each.symbol, open: true })
                }
                className={cn(
                  'flex flex-col items-center focus-visible:-outline-offset-3',
                  follows
                    ? 'gap-2 rounded-control'
                    : 'gap-2 rounded-card bg-card p-3 lg:w-full line-in transition-[filter] duration-quick ease-out hover:brightness-[0.97]',
                )}
              >
                {follows ? (
                  <ChordDiagram chord={each} className="h-[42px] w-auto landscape-phone:h-8" />
                ) : (
                  <MiniKeys keys={each.keys} />
                )}
                <span
                  aria-hidden
                  className={cn(
                    'leading-tight',
                    follows
                      ? 'font-sans text-sm leading-6 font-medium'
                      : 'font-sans text-base font-bold',
                    now && 'font-bold',
                  )}
                >
                  {follows ? (
                    <RaisedSymbol symbol={each.symbol} />
                  ) : (
                    <LeadSymbol text={printedSymbol(each.symbol)} />
                  )}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {shown && chord ? (
        <ChordSheet
          chord={chord}
          open={shown.open}
          onOpenChange={(open) => setShown({ ...shown, open })}
        />
      ) : null}
    </>
  )
}
