import { Music } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Take, TakeId } from '@/entities/take'
import { StatusMessage } from '@piano/ui'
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
  return (
    <ul
      aria-label={t('recorder.title')}
      className={
        onPick && !picked
          ? 'grid grid-cols-3 gap-4'
          : 'flex flex-col overflow-hidden card rows-hairline'
      }
    >
      {list.map((take) => (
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
      ))}
    </ul>
  )
}
