import { useTranslation } from 'react-i18next'
import { useBarRangeText, type Piece } from '@/entities/piece'
import type { BarMarks } from '@piano/music'
import { Group, Row } from '@piano/ui'
import type { SectionLessons } from '../model/section-lessons'
import { SectionLink } from './SectionLink'

export function SongSections({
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
  const barsText = useBarRangeText()
  return (
    <Group level="section" list title={t('learnSong.sections')}>
      {headings.map((heading, section) => {
        const each = sections[section]
        const bars = each ? barsText(each.bars, pickup, marks) : ''
        const said = [
          ...(each && each.rounds > 1 ? [t('learnSection.rounds', { n: each.rounds })] : []),
          ...(bars && heading ? [bars] : []),
        ].join(' · ')
        return (
          <li key={section}>
            <Row
              as="link"
              title={heading || bars}
              value={said || undefined}
              render={<SectionLink piece={piece} section={section} />}
            />
          </li>
        )
      })}
    </Group>
  )
}
