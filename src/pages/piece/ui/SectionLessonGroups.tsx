import { useTranslation } from 'react-i18next'
import { usePatternName } from '@/entities/pattern'
import type { Piece } from '@/entities/piece'
import type { Performance } from '@/shared/lib/arrangement'
import { printedSymbol } from '@/shared/lib/music'
import { SettingsGroup } from '@/shared/ui'
import type { SectionLessons } from '../model/section-lessons'
import { ChordLessons } from './ChordLessons'
import { LessonRow } from './LessonRow'

export function SectionLessonGroups({
  piece,
  performance,
  lessons: { chords, sequences, changes, patterns },
}: {
  piece: Pick<Piece, 'id'>
  performance: Performance
  lessons: SectionLessons
}) {
  const { t } = useTranslation('piece')
  const patternName = usePatternName()
  const oneAtATime = changes.length > 1 ? changes : []
  return (
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-8">
      <div className="flex min-w-0 flex-col gap-4 lg:gap-5">
        <ChordLessons pieceId={piece.id} performance={performance} chords={chords} />
        {sequences.length > 0 ? (
          <SettingsGroup title={t('learnSection.inTime')} info={t('learnSection.inTimeInfo')} flush>
            {sequences.map((sequence) => (
              <LessonRow
                key={sequence.key}
                pieceId={piece.id}
                lesson={sequence}
                title={sequence.symbols.map(printedSymbol).join(' · ')}
              />
            ))}
          </SettingsGroup>
        ) : null}
      </div>
      <div className="flex min-w-0 flex-col gap-4 lg:gap-5">
        {oneAtATime.length > 0 ? (
          <SettingsGroup
            title={t('learnSection.oneChange')}
            info={t('learnSection.oneChangeInfo')}
            flush
          >
            {oneAtATime.map((change) => (
              <LessonRow
                key={`${change.from} ${change.to}`}
                pieceId={piece.id}
                lesson={change}
                title={t('learnSection.change', {
                  from: printedSymbol(change.from),
                  to: printedSymbol(change.to),
                })}
              />
            ))}
          </SettingsGroup>
        ) : null}
        {patterns.length > 0 ? (
          <SettingsGroup
            title={t('learnSection.pattern', { count: patterns.length })}
            info={t('learnSection.patternInfo')}
            flush
          >
            {patterns.map((pattern) => (
              <LessonRow
                key={pattern.pattern}
                pieceId={piece.id}
                lesson={pattern}
                title={`${patternName(pattern.pattern) ?? t('learnSection.pattern', { count: 1 })} · ${t('learnSection.patternOn', { chord: printedSymbol(pattern.symbol) })}`}
              />
            ))}
          </SettingsGroup>
        ) : null}
      </div>
    </div>
  )
}
