import { Music } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Take, TakeId } from '@/entities/take'
import { Group, StatusMessage } from '@piano/ui'
import { useTakePlay } from './use-take-play'
import { TakeRow } from './TakeRow'

export function TakeList({
  list,
  picked,
  onChoose,
  current,
  onPick,
}: {
  list: readonly Take[]
  picked: ReadonlySet<TakeId> | null
  onChoose: (id: TakeId) => void
  current?: TakeId
  onPick?: (id: TakeId) => void
}) {
  const { t } = useTranslation('editor')
  const play = useTakePlay()
  if (list.length === 0)
    return (
      <StatusMessage icon={Music} title={t('recorder.none')} description={t('recorder.noneLine')} />
    )
  const rows = list.map((take) => (
    <TakeRow
      key={take.id}
      take={take}
      playing={play.playing?.id === take.id}
      onPlay={() => (play.playing?.id === take.id ? play.stop() : play.playFrom(take, 0))}
      {...(picked ? { chosen: picked.has(take.id) } : {})}
      onChoose={() => onChoose(take.id)}
      {...(onPick && !picked
        ? { current: take.id === current, onPick: () => onPick(take.id) }
        : {})}
    />
  ))
  return onPick && !picked ? (
    <ul aria-label={t('recorder.title')} className="grid grid-cols-3 gap-4">
      {rows}
    </ul>
  ) : (
    <Group list label={t('recorder.title')}>
      {rows}
    </Group>
  )
}
