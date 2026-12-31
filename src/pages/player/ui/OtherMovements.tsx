import { Button } from '@piano/ui'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { usePatternsRepository } from '@/entities/pattern'
import {
  arrangePiece,
  flowCasts,
  flowOf,
  focusPiece,
  type ChartPiece,
  type FlowCast,
  type FlowId,
  type LayoutRef,
  type PracticeChoice,
} from '@/entities/piece'
import { MovementPages, type SheetViewChoice } from '@/widgets/score-view'
import { movementName } from '../model/movement-name'

type ChoiceOf = (movement: ChartPiece) => PracticeChoice

function PagesOf({
  piece,
  id,
  choiceOf,
  name,
  view,
  layout,
}: {
  piece: ChartPiece
  id: FlowId
  choiceOf: ChoiceOf
  name: string
  view: SheetViewChoice
  layout: LayoutRef
}) {
  const patterns = usePatternsRepository()
  const movement = useMemo(() => {
    const focused = focusPiece(piece, id)
    return { piece: focused, performance: arrangePiece(focused, choiceOf(focused), patterns) }
  }, [piece, id, choiceOf, patterns])
  return <MovementPages movement={movement} title={name} view={view} layout={layout} />
}

export function OtherMovements({
  piece,
  choiceOf,
  view,
  layout,
  onOpen,
}: {
  piece: ChartPiece
  choiceOf: ChoiceOf
  view: SheetViewChoice
  layout: LayoutRef
  onOpen: (id: FlowId) => void
}) {
  const { t } = useTranslation('player')
  const casts = flowCasts(piece)
  const shown = casts.findIndex((cast) => cast.id === flowOf(piece).id)
  const before = casts[shown - 1]
  const [next, ...later] = casts.slice(shown + 1)
  const nameOf = (id: FlowId) => movementName(casts, id, (n) => t('movement.untitled', { n }))
  const link = ({ id }: FlowCast, back = false) => (
    <Button key={id} tone="outline" className="max-w-full" onClick={() => onOpen(id)} size="large">
      {back ? <ArrowLeft data-icon="inline-start" aria-hidden /> : null}
      <span className="truncate">{t('movement.open', { name: nameOf(id) })}</span>
      {back ? null : <ArrowRight data-icon="inline-end" aria-hidden />}
    </Button>
  )
  const pages = ({ id }: FlowCast) =>
    view.layout === 'page' ? (
      <PagesOf
        piece={piece}
        id={id}
        choiceOf={choiceOf}
        name={nameOf(id)}
        view={view}
        layout={layout}
      />
    ) : null
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex max-w-full flex-wrap justify-center gap-3">
        {before ? link(before, true) : null}
        {next ? link(next) : null}
      </div>
      {next ? pages(next) : null}
      {view.layout === 'page'
        ? later.map((cast) => (
            <div key={cast.id} className="flex flex-col items-center gap-8">
              {link(cast)}
              {pages(cast)}
            </div>
          ))
        : null}
    </div>
  )
}
