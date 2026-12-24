import { ArrowRight } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { usePatternsRepository } from '@/entities/pattern'
import { flowCasts, flowOf, focusPiece, type ChartPiece, type FlowId } from '@/entities/piece'
import { PHONE_UPRIGHT, useMediaQuery } from '@/shared/lib'
import { Button } from '@/shared/ui/primitives/button'
import { MovementPages, type SheetViewChoice } from '@/widgets/score-view'
import { movementName } from '../model/movement-name'
import { resolveChoice, type PlayerSearch } from '../model/player-search'

function TransposedPages({
  piece,
  id,
  transpose,
  name,
  view,
}: {
  piece: ChartPiece
  id: FlowId
  transpose: PlayerSearch['transpose']
  name: string
  view: SheetViewChoice
}) {
  const patterns = usePatternsRepository()
  const movement = useMemo(() => focusPiece(piece, id), [piece, id])
  const choice = useMemo(
    () => resolveChoice(movement, transpose === undefined ? {} : { transpose }, patterns),
    [movement, transpose, patterns],
  )
  return <MovementPages piece={movement} choice={choice} name={name} view={view} />
}

export function LaterMovements({
  piece,
  transpose,
  view,
  onOpen,
}: {
  piece: ChartPiece
  transpose: PlayerSearch['transpose']
  view: SheetViewChoice
  onOpen: (id: FlowId) => void
}) {
  const { t } = useTranslation('player')
  const casts = flowCasts(piece)
  const later = casts.slice(casts.findIndex((cast) => cast.id === flowOf(piece).id) + 1)
  const upright = useMediaQuery(PHONE_UPRIGHT)
  const paged = view.layout === 'page' && !upright
  return (paged ? later : later.slice(0, 1)).map(({ id }) => {
    const name = movementName(casts, id, (n) => t('movement.untitled', { n }))
    return (
      <div key={id} className="flex flex-col items-center gap-8">
        <Button variant="soft" size="lg" className="max-w-full" onClick={() => onOpen(id)}>
          <span className="truncate">{t('movement.open', { name })}</span>
          <ArrowRight data-icon="inline-end" aria-hidden />
        </Button>
        {paged ? (
          <TransposedPages piece={piece} id={id} transpose={transpose} name={name} view={view} />
        ) : null}
      </div>
    )
  })
}
