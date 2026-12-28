import { stageRank } from '@/entities/step'
import { useTranslation } from 'react-i18next'
import type { BookPattern } from '@/entities/pattern'
import { LevelMark, MarkButton, PlayButton, Row } from '@piano/ui'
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
      aria-pressed={chosen}
      className="aria-pressed:bg-chosen aria-pressed:text-chosen-foreground aria-pressed:ring-2 aria-pressed:ring-chosen-edge aria-pressed:ring-inset"
      disabled={need !== null}
      reason={need ?? undefined}
      lead={<PatternThumb pattern={pattern} />}
      title={item.name}
      detail={need ?? item.extra}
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
          <MarkButton mark="favourite" on={item.favourite} onToggle={onFavourite} />
        </>
      }
    />
  )
}
