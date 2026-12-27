import { useLocale } from '@piano/ui/lib'
import type { ShownKeys } from '@piano/ui/music'
import { Link } from '@tanstack/react-router'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { catalogPatterns, requirePattern, type PatternId } from '@/entities/pattern'
import { entryTitles, type Piece } from '@/entities/piece'

import { localText } from '@/shared/i18n'
import { unbroken } from '@/shared/lib'
import { usePlayback } from '@/shared/lib/services'
import { ButtonLink, PlayButton } from '@piano/ui'
import { patternOpening } from '../model/pattern-example'

export function PatternExample({
  pattern,
  piece,
  onShow,
}: {
  pattern: PatternId
  piece: Piece
  onShow: (shown: ShownKeys) => void
}) {
  const { t } = useTranslation(['learn', 'music'])
  const locale = useLocale()
  const titleId = useId()
  const playback = usePlayback<'opening'>()
  const { name, description } = requirePattern(catalogPatterns, pattern)
  return (
    <article aria-labelledby={titleId} className="flex flex-col gap-2">
      <h3 id={titleId} className="font-sans text-lg font-bold">
        {localText(name, locale)}
      </h3>
      {description ? <p className="text-base">{unbroken(localText(description, locale))}</p> : null}
      <p className="text-sm text-muted-foreground">
        {t('learn:example.over', { piece: entryTitles(piece, locale).primary })}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <PlayButton
          label={t('music:play')}
          playing={playback.playing === 'opening'}
          onClick={() =>
            playback.toggle('opening', () => {
              const opening = patternOpening(piece, pattern)
              onShow(opening.shown)
              return opening.sounds
            })
          }
        />
        <ButtonLink
          variant="outline"
          render={<Link to="/play/$pieceId" params={{ pieceId: piece.id }} search={{ pattern }} />}
        >
          {t('learn:example.openInPlayer')}
        </ButtonLink>
      </div>
    </article>
  )
}
