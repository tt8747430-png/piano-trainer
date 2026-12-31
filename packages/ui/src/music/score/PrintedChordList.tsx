import { useTranslation } from 'react-i18next'
import { printedSymbol } from '@piano/music'
import { cn } from '../../lib/cn'
import { KeyDiagram } from '../KeyDiagram'
import { usePageText } from '../page-text'
import type { chordList } from './chord-diagrams'
import { RowSymbol } from './RowSymbol'

export function PrintedChordList({ list }: { list: ReturnType<typeof chordList> }) {
  const { t } = useTranslation('music')
  const text = usePageText()
  return (
    <ul
      aria-label={t('songChordList')}
      data-slot="chord-list"
      className="relative m-0 list-none p-0"
      style={{ ...text, height: list.height }}
    >
      {list.chords.map(({ symbol, keys, bass, left, top, width, height }) => (
        <li
          key={symbol}
          aria-label={printedSymbol(symbol)}
          className="absolute"
          style={{ left, top, width, height }}
        >
          <span
            aria-hidden
            className={cn(
              'absolute bottom-full left-1/2 -translate-x-1/2 text-ground-ink',
              'font-[family-name:var(--chords-font,var(--font-score))] leading-none font-semibold whitespace-nowrap',
            )}
            style={{ fontSize: list.nameSize, paddingBottom: list.nameSize * 0.3 }}
          >
            <RowSymbol symbol={symbol} />
          </span>
          <KeyDiagram keys={keys} ring={bass ?? undefined} onPaper />
        </li>
      ))}
    </ul>
  )
}
