import { SongPreviewSkeleton } from '@piano/ui/music'
import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { Music, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSongMaking, type SharedSong } from '@/entities/piece'
import { readSongLink } from '@/features/share'
import { ButtonLink, BackButton, ScreenHeader, StatusMessage } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { SongPreview } from '@/widgets/score-view'

type Reading =
  | { readonly kind: 'reading' }
  | { readonly kind: 'none' }
  | { readonly kind: 'song'; readonly song: SharedSong }

export function SharedSongPage() {
  const { t } = useTranslation('songs')
  const { song: data } = useSearch({ from: '/shell/songs/shared' })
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
      <ScreenHeader title={title} back={<BackButton />} />
      {reading.kind === 'reading' ? (
        <div aria-busy>
          <p role="status" className="sr-only">
            {t('shared.reading')}
          </p>
          <SongPreviewSkeleton />
        </div>
      ) : reading.kind === 'none' ? (
        <StatusMessage
          icon={Music}
          title={t('shared.none')}
          description={t('shared.noneLine')}
          action={
            <ButtonLink size="lg" variant="outline" render={<Link to="/songs" />}>
              {t('shared.toSongs')}
            </ButtonLink>
          }
        />
      ) : (
        <>
          <Button
            size="lg"
            className="sm:self-start"
            disabled={adding}
            onClick={() => add(reading.song)}
          >
            <Plus aria-hidden data-icon="inline-start" />
            {t('shared.add')}
          </Button>
          <SongPreview song={reading.song} />
        </>
      )}
    </div>
  )
}
