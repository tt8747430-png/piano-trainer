import { stageRank } from '@/entities/step'
import { unbroken } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import type { BookPattern } from '@/entities/pattern'
import { LevelMark, FavouriteButton, PlayButton, Row } from '@piano/ui'
import { type LibraryItem } from '@/features/manage-items'
import { PatternThumb } from './PatternThumb'
import { CHOSEN_HOOK } from './dom-hooks'

export function PatternRow({
  item,
  pattern,
  chosen,
  need,
  playing,
  onChoose,
  onListen,
  onFavourite,
}: {
  item: LibraryItem
  pattern: BookPattern
  chosen: boolean
  need: string | null
  playing: boolean
  onChoose: () => void
  onListen: () => void
  onFavourite: () => void
}) {
  const { t } = useTranslation(['player', 'common'])
  return (
    <Row
      {...CHOSEN_HOOK.when(chosen)}
      chosen={chosen}
      reason={need ?? undefined}
      lead={<PatternThumb pattern={pattern} />}
      title={unbroken(item.name)}
      detail={need ?? (item.extra === undefined ? undefined : unbroken(item.extra))}
      trailing={
        item.stage ? (
          <LevelMark rank={stageRank(item.stage)} label={t(`common:stage.${item.stage}`)} />
        ) : null
      }
      onClick={onChoose}
      controls={
        <>
          <PlayButton
            label={t('player:patternSheet.listen', { name: item.name })}
            playing={playing}
            onPlay={onListen}
          />
          <FavouriteButton on={item.favourite} onToggle={onFavourite} />
        </>
      }
    />
  )
}
