import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import type { SharedSong } from '@/entities/piece'
import { PlayableScore } from './PlayableScore'
import { LINES_VIEW, useSongSheet } from './use-song-sheet'

const OPENING_BARS = 10
const OPENING_SYSTEMS = { phone: 1, laptop: 2 } as const
const STILL = () => undefined

export function SongOpening({ song }: { song: SharedSong }) {
  const { t } = useTranslation('piece')
  const laptop = useMediaQuery(LAPTOP)
  const { sheet } = useSongSheet(song, OPENING_BARS)
  return (
    <figure
      role="img"
      aria-label={t('firstPage')}
      className="overflow-hidden card px-4 pt-6 pb-8 text-foreground print:ring-0"
    >
      <div aria-hidden inert>
        <PlayableScore
          {...sheet}
          view={LINES_VIEW}
          current={0}
          cursor={false}
          systems={OPENING_SYSTEMS[laptop ? 'laptop' : 'phone']}
          onJump={STILL}
        />
      </div>
    </figure>
  )
}
