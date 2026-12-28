import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { selectDays, streak, useProgress } from '@/entities/progress'
import { PlayedThrough, speedTempo, type PracticePlayer } from '@/widgets/player'
import { useToday } from '@/widgets/practice-days'
import type { Hands } from '@piano/music'

const SLOWER = 0.7

export function PassDone({
  player,
  hands,
  pickup,
  bestBefore,
}: {
  player: PracticePlayer
  hands: Hands
  pickup: boolean
  bestBefore: number | null
}) {
  const { t } = useTranslation('common')
  const pass = player.feedback?.kind === 'finished' ? player.feedback : null
  const finished = pass !== null
  const [open, setOpen] = useState(false)
  const [wasFinished, setWasFinished] = useState(finished)
  if (wasFinished !== finished) {
    setWasFinished(finished)
    if (finished) setOpen(true)
  }
  const days = useProgress(selectDays)
  const today = useToday()
  const daysInARow = useMemo(() => streak(days, today), [days, today])
  if (!pass) return null
  return (
    <PlayedThrough
      open={open}
      onOpenChange={setOpen}
      pass={pass}
      pickup={pickup}
      hands={t(`hands.${hands}`)}
      bestBefore={bestBefore}
      tempo={player.tempo}
      ownTempo={player.ownTempo}
      streak={daysInARow}
      onPractise={(bars) => {
        player.setLoop(bars)
        player.setTempo(speedTempo(player.ownTempo, SLOWER))
      }}
      onLoopBars={player.setLoop}
      onAgain={player.practice.play}
      onTryPlay={() => player.listenAt(player.tempo)}
    />
  )
}
