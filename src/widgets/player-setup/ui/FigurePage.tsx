import { useLocale } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import { figureNeed, type HandFigures, type PatternFit } from '@/entities/pattern'
import { localText } from '@/shared/i18n'
import type { Figure } from '@piano/music/arrangement'
import { FigureRoll } from './FigureRoll'
import { ListPage } from './ListPage'

export function FigurePage({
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
  ids: readonly string[]
  sections?: readonly { readonly label: string; readonly ids: readonly string[] }[]
  figures: HandFigures<Figure>
  value: string | null
  fit: PatternFit
  onChoose: (id: string | undefined) => void
}) {
  const { t } = useTranslation('player')
  const locale = useLocale()
  const choice = (id: string) => {
    const { name, figure } = figures.get(id)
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
