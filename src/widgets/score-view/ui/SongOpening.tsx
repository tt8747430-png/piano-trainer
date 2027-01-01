import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import type { SharedSong } from '@/entities/piece'
import { OPEN_PLAINLY } from '@/shared/lib'
import { PlayableScore } from './PlayableScore'
import { LINES_VIEW, useSongSheet } from './use-song-sheet'

const OPENING_BARS = 10
const OPENING_SYSTEMS = { phone: 1, laptop: 2 } as const

export function SongOpening({ pieceId, song }: { pieceId: string; song: SharedSong }) {
  const { t } = useTranslation('piece')
  const laptop = useMediaQuery(LAPTOP)
  const { sheet } = useSongSheet(song, OPENING_BARS)
  return (
    <Link
      to="/play/$pieceId"
      params={{ pieceId }}
      state={OPEN_PLAINLY}
      aria-label={t('openScore')}
      className="block overflow-hidden card reacts px-4 pt-6 pb-8 text-foreground print:ring-0"
    >
      <div aria-hidden inert>
        <PlayableScore
          sheet={sheet}
          view={LINES_VIEW}
          systems={OPENING_SYSTEMS[laptop ? 'laptop' : 'phone']}
        />
      </div>
    </Link>
  )
}
