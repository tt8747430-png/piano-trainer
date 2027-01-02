import { Link, useLocation, useNavigate, useSearch } from '@tanstack/react-router'
import { Music, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSongMaking, type SharedSong } from '@/entities/piece'
import { readSongLink } from '@/features/share'
import { ScreenHeader, StatusMessage, Button } from '@piano/ui'
import { SongPreview } from '@/widgets/score-view'

type Reading =
  | { readonly kind: 'reading' }
  | { readonly kind: 'none' }
  | { readonly kind: 'song'; readonly song: SharedSong }

export function SharedSongPage() {
  const { t } = useTranslation(['songs', 'common'])
  const { song: inSearch = '' } = useSearch({ from: '/shell/songs/shared' })
  const data = useLocation({ select: ({ hash }) => hash }) || inSearch
  const making = useSongMaking()
  const navigate = useNavigate()
  const [reading, setReading] = useState<Reading>({ kind: 'reading' })
  useEffect(() => {
    let current = true
    void readSongLink(data).then((song) => {
      if (current) setReading(song ? { kind: 'song', song } : { kind: 'none' })
    })
    return () => {
      current = false
    }
  }, [data])
  const added = useRef(false)
  const [adding, setAdding] = useState(false)
  const add = (song: SharedSong) => {
    if (added.current || !making) return
    added.current = true
    setAdding(true)
    const id = making.add(song)
    void navigate({ to: '/songs/$pieceId', params: { pieceId: id }, replace: true })
  }
  const title = reading.kind === 'song' ? reading.song.title : t('shared.title')
  return (
    <div className="flex flex-col gap-6">
      <ScreenHeader title={title} back />
      {reading.kind === 'reading' ? (
        <div aria-busy>
          <p role="status" className="sr-only">
            {t('shared.reading')}
          </p>
          <SongPreview song={undefined} />
        </div>
      ) : reading.kind === 'none' ? (
        <StatusMessage
          icon={Music}
          title={t('shared.none')}
          description={t('shared.noneLine')}
          action={
            <Button tone="outline" render={<Link to="/songs" />} size="large">
              {t('common:notFound.toSongs')}
            </Button>
          }
        />
      ) : (
        <>
          <Button
            className="sm:self-start"
            waiting={adding}
            onClick={() => add(reading.song)}
            size="large"
            icon={Plus}
          >
            {t('shared.add')}
          </Button>
          <SongPreview song={reading.song} />
        </>
      )}
    </div>
  )
}
