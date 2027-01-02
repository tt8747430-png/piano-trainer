import { useLocale, unbroken } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { entryTitles } from '@/entities/piece'

import { localText } from '@/shared/i18n'
import { usePlayback } from '@/shared/lib/services'
import { Button, PlayButton } from '@piano/ui'
import { patternOpening, type PlayedPattern } from '../model/pattern-example'

export function PatternExample(played: PlayedPattern) {
  const { t } = useTranslation(['learn', 'music'])
  const locale = useLocale()
  const titleId = useId()
  const playback = usePlayback<'opening'>()
  const { name, description } = played.pattern
  return (
    <article aria-labelledby={titleId} className="flex flex-col gap-2 not-first:pt-3">
      <h3 id={titleId} className="part-title">
        {unbroken(localText(name, locale))}
      </h3>
      {description ? <p className="text-base">{unbroken(localText(description, locale))}</p> : null}
      <p className="text-sm text-muted-foreground">
        {t('learn:example.over', { piece: entryTitles(played.piece, locale).primary })}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <PlayButton
          label={t('music:play')}
          playing={playback.playing === 'opening'}
          onPlay={() => playback.toggle('opening', () => patternOpening(played))}
        />
        <Button
          tone="outline"
          render={
            <Link
              to="/play/$pieceId"
              params={{ pieceId: played.piece.id }}
              search={{ pattern: played.pattern.id }}
            />
          }
        >
          {t('learn:example.openInPlayer')}
        </Button>
      </div>
    </article>
  )
}
