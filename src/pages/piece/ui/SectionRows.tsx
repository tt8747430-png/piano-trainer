import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import type { Piece } from '@/entities/piece'
import { printedBarNumber, type BarMarks } from '@/shared/lib/music'
import { GROUPED_LIST, HEADED_SECTION, OpensMark, ROW_CLASS, SectionHead } from '@/shared/ui'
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
  const id = useId()
  return (
    <section aria-labelledby={id} className={HEADED_SECTION}>
      <SectionHead id={id} title={t('learnSong.sections')} />
      <ul className={GROUPED_LIST}>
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
              <SectionLink piece={piece} section={section} className={ROW_CLASS}>
                <span className="min-w-0 flex-1 truncate">{heading}</span>
                {said ? (
                  <span className="shrink-0 whitespace-nowrap text-muted-foreground tabular-nums">
                    {said}
                  </span>
                ) : null}
                <OpensMark />
              </SectionLink>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
