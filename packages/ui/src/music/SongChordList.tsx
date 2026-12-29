import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { printedSymbol } from '@piano/music'
import { cn, elementIn, useNoteSpelling, useScrollMotion } from '../lib'
import { KeyDiagram, type DrawnChord } from './KeyDiagram'
import { ChordSymbol } from './ChordSymbol'

interface SongChords {
  readonly chords: readonly DrawnChord[]
  readonly onChord: (symbol: string) => void
}

type SongChordListProps =
  | (SongChords & { readonly look: 'cards'; readonly sounding?: undefined })
  | (SongChords & { readonly look: 'strip'; readonly sounding: string | null })

const LOOKS = {
  cards: {
    list: '-mx-4 gap-2 px-4 sm:mx-0 sm:flex-wrap sm:px-0 lg:grid lg:grid-cols-6 lg:overflow-visible',
    chord: 'rounded-card bg-card p-3 line-in reacts lg:w-full',
    name: 'text-base font-semibold',
  },
  strip: {
    list: '-mx-1 gap-2',
    chord: 'rounded-control px-1 pt-1',
    name: 'text-sm leading-6 font-medium',
  },
} as const

export function SongChordList({ look, chords, sounding, onChord }: SongChordListProps) {
  const { t } = useTranslation('music')
  const spell = useNoteSpelling()
  const row = useRef<HTMLUListElement>(null)
  const motion = useScrollMotion()
  const styles = LOOKS[look]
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
    <ul
      ref={row}
      aria-label={t('songChordList')}
      className={cn(
        'relative flex scroll-edges-x overflow-x-auto overscroll-x-contain scrollbar-none',
        styles.list,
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
                look === 'strip'
                  ? undefined
                  : t('chordDiagram', {
                      symbol: printedSymbol(each.symbol),
                      notes: each.notes.map(spell).join(' '),
                    })
              }
              onClick={() => onChord(each.symbol)}
              className={cn(
                'flex flex-col items-center gap-2 focus-visible:-outline-offset-3',
                styles.chord,
                now ? 'bg-play text-ink' : look === 'strip' && 'reacts',
              )}
            >
              {look === 'strip' ? (
                <KeyDiagram
                  chord={each}
                  sounding={now}
                  className="h-[42px] w-auto landscape-phone:h-8"
                />
              ) : (
                <KeyDiagram keys={each.keys} marks="filled" />
              )}
              <span
                aria-hidden
                className={cn('font-sans leading-tight', styles.name, now && 'font-semibold')}
              >
                <ChordSymbol symbol={each.symbol} />
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
