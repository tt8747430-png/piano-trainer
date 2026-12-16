import type { TFunction } from 'i18next'
import type { ArrangerNumber, Main, SectionMarks } from '@/shared/lib/arrangement'

export const ROMAN: Readonly<Record<ArrangerNumber, string>> = { 1: 'I', 2: 'II', 3: 'III' }

export function marksLine(
  marks: SectionMarks,
  t: TFunction<'practice'>,
  list: (items: readonly string[]) => string,
): string {
  const mains = marks.mains.filter((main): main is Main => main !== null)
  return [
    marks.intro === null ? null : t('chordPlayer.arranger.intro', { n: ROMAN[marks.intro] }),
    mains.length ? list(mains.map((main) => t('chordPlayer.arranger.main', { main }))) : null,
    marks.into === null ? null : t(`chordPlayer.arranger.into.${marks.into}`),
    marks.ending === null ? null : t('chordPlayer.arranger.ending', { n: ROMAN[marks.ending] }),
  ]
    .filter(Boolean)
    .join(' · ')
}
