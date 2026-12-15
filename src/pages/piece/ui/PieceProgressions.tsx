import { Link } from '@tanstack/react-router'
import { useId, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { Piece } from '@/entities/piece'
import { libraryLine, libraryParam, progressionsOf } from '@/entities/progression-library'
import { localText, useLocale } from '@/shared/i18n'
import { keyParam } from '@/shared/lib/music'
import { GROUPED_LIST, OpensMark, ROW_CLASS } from '@/shared/ui'

export function PieceProgressions({ piece }: { piece: Piece }) {
  const { t } = useTranslation('piece')
  const locale = useLocale()
  const id = useId()
  const used = useMemo(() => progressionsOf(piece), [piece])
  if (used.length === 0) return null
  return (
    <div className="flex flex-col">
      <span id={id} className="sr-only">
        {t('progressions')}
      </span>
      <ul aria-labelledby={id} className={GROUPED_LIST}>
        {used.map(({ progression, key }) => (
          <li key={progression.id}>
            <Link
              to="/practice/progressions/line"
              search={{
                key: keyParam(key),
                p: libraryParam(progression, key.minor),
                ...(progression.size ? { size: progression.size } : {}),
              }}
              className={ROW_CLASS}
            >
              <span className="min-w-0 flex-1 truncate">{localText(progression.name, locale)}</span>
              <span className="shrink-0 whitespace-nowrap text-muted-foreground">
                {libraryLine(progression, key.minor)}
              </span>
              <OpensMark />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
