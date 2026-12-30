import { useTranslation } from 'react-i18next'
import { usePatternName } from '@/entities/pattern'
import type { Piece } from '@/entities/piece'
import type { Performance } from '@piano/music/arrangement'
import { printedSymbol } from '@piano/music'
import { Group } from '@piano/ui'
import type { SectionLessons } from '../model/section-lessons'
import { ChordLessons } from './ChordLessons'
import { SectionLessonRow } from './SectionLessonRow'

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
      <div className="flex min-w-0 flex-col gap-4 lg:gap-6">
        <ChordLessons pieceId={piece.id} performance={performance} chords={chords} />
        {sequences.length > 0 ? (
          <Group title={t('learnSection.inTime')} info={t('learnSection.inTimeInfo')}>
            {sequences.map((sequence) => (
              <SectionLessonRow
                key={sequence.key}
                pieceId={piece.id}
                lesson={sequence}
                title={sequence.symbols.map(printedSymbol).join(' · ')}
              />
            ))}
          </Group>
        ) : null}
      </div>
      <div className="flex min-w-0 flex-col gap-4 lg:gap-6">
        {oneAtATime.length > 0 ? (
          <Group title={t('learnSection.oneChange')} info={t('learnSection.oneChangeInfo')}>
            {oneAtATime.map((change) => (
              <SectionLessonRow
                key={`${change.from} ${change.to}`}
                pieceId={piece.id}
                lesson={change}
                title={t('learnSection.change', {
                  from: printedSymbol(change.from),
                  to: printedSymbol(change.to),
                })}
              />
            ))}
          </Group>
        ) : null}
        {patterns.length > 0 ? (
          <Group
            title={t('learnSection.pattern', { count: patterns.length })}
            info={t('learnSection.patternInfo')}
          >
            {patterns.map((pattern) => (
              <SectionLessonRow
                key={pattern.pattern}
                pieceId={piece.id}
                lesson={pattern}
                title={`${patternName(pattern.pattern) ?? t('learnSection.pattern', { count: 1 })} · ${t('learnSection.patternOn', { chord: printedSymbol(pattern.symbol) })}`}
              />
            ))}
          </Group>
        ) : null}
      </div>
    </div>
  )
}
