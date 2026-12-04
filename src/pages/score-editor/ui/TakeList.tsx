import { Music } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { selectMidi, useSettingsStoreApi } from '@/entities/settings'
import { takeSounds, type Take, type TakeId } from '@/entities/take'
import { usePlayback } from '@/shared/lib/services'
import { Said } from '@/shared/ui'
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
  const playback = usePlayback<TakeId>()
  const settings = useSettingsStoreApi()
  if (list.length === 0)
    return <Said icon={Music} title={t('recorder.none')} description={t('recorder.noneLine')} />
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
          playing={playback.playing === take.id}
          onPlay={() =>
            playback.toggle(take.id, () => takeSounds(take, selectMidi(settings.getState()).touch))
          }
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
