import { Button } from '@piano/ui'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { usePatternsRepository } from '@/entities/pattern'
import {
  flowCasts,
  flowOf,
  focusPiece,
  type ChartPiece,
  type FlowCast,
  type FlowId,
} from '@/entities/piece'
import { MovementPages, type SheetViewChoice } from '@/widgets/score-view'
import { movementName } from '../model/movement-name'
import { resolveChoice, type PlayerSearch } from '../model/player-search'

type InKey = Pick<PlayerSearch, 'transpose' | 'tonic'>

function TransposedPages({
  piece,
  id,
  inKey,
  name,
  view,
}: {
  piece: ChartPiece
  id: FlowId
  inKey: InKey
  name: string
  view: SheetViewChoice
}) {
  const patterns = usePatternsRepository()
  const movement = useMemo(() => focusPiece(piece, id), [piece, id])
  const choice = useMemo(
    () => resolveChoice(movement, inKey, patterns),
    [movement, inKey, patterns],
  )
  return <MovementPages piece={movement} choice={choice} name={name} view={view} />
}

export function OtherMovements({
  piece,
  inKey,
  view,
  onOpen,
}: {
  piece: ChartPiece
  inKey: InKey
  view: SheetViewChoice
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
      <TransposedPages piece={piece} id={id} inKey={inKey} name={nameOf(id)} view={view} />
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
