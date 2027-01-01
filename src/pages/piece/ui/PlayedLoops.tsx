import { Link } from '@tanstack/react-router'
import { Repeat } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useBarRangeText, type Piece } from '@/entities/piece'
import { useProgress } from '@/entities/progress'
import { loopParam } from '@/features/playback'
import { opensOnPickup } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'
import { sentenceStart } from '@/shared/lib'
import { Button, Group } from '@piano/ui'
import { useLocale } from '@piano/ui/lib'

export function PlayedLoops({ piece, performance }: { piece: Piece; performance: Performance }) {
  const { t } = useTranslation('piece')
  const barsText = useBarRangeText()
  const locale = useLocale()
  const { bars, meter } = performance
  const loops = useProgress((state) => state.loops[piece.id])
    ?.filter(({ last }) => last < bars.length)
    .toSorted((a, b) => a.first - b.first || a.last - b.last)
  if (!loops || loops.length === 0) return null
  const pickup = opensOnPickup(bars, meter)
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
                {sentenceStart(barsText(loop, pickup, bars), locale)}
              </Button>
            </li>
          ))}
        </ul>
      </Group>
    </div>
  )
}
