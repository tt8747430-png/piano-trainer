import { useLocale } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { Piece } from '@/entities/piece'
import { progressionLine, progressionParam, progressionsOf } from '@/entities/progression-library'
import { localText } from '@/shared/i18n'
import { keyAndMode } from '@piano/music'
import { Group, Row } from '@piano/ui'

const CHORDS_ON_A_LINE = 4

const shownLine = (line: string) =>
  line.split('–').length > CHORDS_ON_A_LINE ? line : line.replace(/\s–\s/g, '\u00a0–\u2060\u00a0')

export function PieceProgressions({ piece }: { piece: Piece }) {
  const { t } = useTranslation('piece')
  const locale = useLocale()
  const used = useMemo(() => progressionsOf(piece), [piece])
  if (used.length === 0) return null
  return (
    <Group label={t('progressions')} list>
      {used.map(({ progression, key }) => (
        <li key={progression.id}>
          <Row
            as="link"
            title={localText(progression.name, locale)}
            value={shownLine(progressionLine(progression, key.minor))}
            render={
              <Link
                to="/practice/progressions/line"
                search={{
                  ...keyAndMode(key),
                  p: progressionParam(progression, key.minor),
                  ...(progression.size ? { size: progression.size } : {}),
                }}
              />
            }
          />
        </li>
      ))}
    </Group>
  )
}
