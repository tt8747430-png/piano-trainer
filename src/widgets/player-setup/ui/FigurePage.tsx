import { useTranslation } from 'react-i18next'
import { figureNeed, type FigureEntry, type PatternFit } from '@/entities/pattern'
import { localText, useLocale } from '@/shared/i18n'
import type { Figure } from '@/shared/lib/arrangement'
import { FigureRoll } from './FigureRoll'
import { ListPage } from './ListPage'

export function FigurePage<Id extends string>({
  hand,
  label,
  ids,
  sections,
  figures,
  value,
  fit,
  onChoose,
}: {
  hand: 'rh' | 'lh'
  label: string
  ids: readonly Id[]
  sections?: readonly { readonly label: string; readonly ids: readonly Id[] }[]
  figures: Readonly<Record<Id, FigureEntry<Figure>>>
  value: Id | null
  fit: PatternFit
  onChoose: (id: Id | undefined) => void
}) {
  const { t } = useTranslation('player')
  const locale = useLocale()
  const choice = (id: Id) => {
    const { name, figure } = figures[id]
    const need = figureNeed(figure, fit)
    return {
      key: id,
      label: localText(name, locale),
      note: need ? t(`needs.${need}`) : undefined,
      picture: <FigureRoll hand={hand} figure={figure} className="text-muted-foreground" />,
      selected: value === id,
      disabled: need !== null,
      onChoose: () => onChoose(id),
    }
  }
  const own = {
    key: 'own',
    label: t('ownFigure'),
    selected: value === null,
    onChoose: () => onChoose(undefined),
  }
  return (
    <ListPage
      label={label}
      groups={
        sections
          ? [
              { choices: [own] },
              ...sections.map((section) => ({
                label: section.label,
                choices: section.ids.map(choice),
              })),
            ]
          : [{ choices: [own, ...ids.map(choice)] }]
      }
    />
  )
}
