import { useTranslation } from 'react-i18next'
import type { Piece } from '@/entities/piece'
import { printedBarNumber, type BarMarks } from '@/shared/lib/music'
import { Group, Row } from '@/shared/ui'
import type { SectionLessons } from '../model/section-lessons'
import { SectionLink } from './SectionLink'

export function SectionRows({
  piece,
  headings,
  sections,
  marks,
  pickup,
}: {
  piece: Pick<Piece, 'id' | 'kind'>
  headings: readonly string[]
  sections: readonly (SectionLessons | null)[]
  marks: readonly BarMarks[]
  pickup: boolean
}) {
  const { t } = useTranslation('piece')
  return (
    <Group level="section" list title={t('learnSong.sections')}>
      {headings.map((heading, section) => {
        const each = sections[section]
        const said = each
          ? [
              ...(each.rounds > 1 ? [t('learnSection.rounds', { n: each.rounds })] : []),
              t('barsFromTo', {
                first: printedBarNumber(marks, each.bars.first, pickup),
                last: printedBarNumber(marks, each.bars.last, pickup),
              }),
            ].join(' · ')
          : null
        return (
          <li key={section}>
            <Row
              as="link"
              title={heading}
              value={said ?? undefined}
              render={<SectionLink piece={piece} section={section} />}
            />
          </li>
        )
      })}
    </Group>
  )
}
