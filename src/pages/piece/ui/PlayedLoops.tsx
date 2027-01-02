import { Link } from '@tanstack/react-router'
import { Repeat } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useLoopName, type Piece } from '@/entities/piece'
import { useProgress } from '@/entities/progress'
import { loopParam } from '@/features/playback'
import type { Performance } from '@piano/music/arrangement'
import { Button, Group } from '@piano/ui'

export function PlayedLoops({ piece, performance }: { piece: Piece; performance: Performance }) {
  const { t } = useTranslation('piece')
  const loopName = useLoopName(performance)
  const loops = useProgress((state) => state.loops[piece.id])
    ?.filter(({ last }) => last < performance.bars.length)
    .toSorted((a, b) => a.first - b.first || a.last - b.last)
  if (!loops || loops.length === 0) return null
  return (
    <div className="print:hidden">
      <Group title={t('practice.loops')} surface="bare">
        <ul className="flex flex-wrap gap-2">
          {loops.map((loop) => (
            <li key={loopParam(loop)}>
              <Button
                tone="outline"
                icon={Repeat}
                render={
                  <Link
                    to="/play/$pieceId"
                    params={{ pieceId: piece.id }}
                    search={{ loop: loopParam(loop) }}
                  />
                }
              >
                {loopName(loop)}
              </Button>
            </li>
          ))}
        </ul>
      </Group>
    </div>
  )
}
