import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { Music, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePiecesStoreApi, type SharedSong } from '@/entities/piece'
import { addSong } from '@/features/edit-piece'
import { readSongLink } from '@/features/share-song'
import { BackButton, ButtonLink, Fab, FloatingActions, Said, ScreenHeader } from '@/shared/ui'
import { SongPreview } from '@/widgets/song-preview'

type Reading =
  | { readonly kind: 'reading' }
  | { readonly kind: 'none' }
  | { readonly kind: 'song'; readonly song: SharedSong }

export function SharedSongPage() {
  const { t } = useTranslation('songs')
  const { song: data } = useSearch({ from: '/shell/songs/shared' })
  const pieces = usePiecesStoreApi()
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
    if (added.current) return
    added.current = true
    setAdding(true)
    const id = addSong(pieces, song)
    void navigate({ to: '/songs/$pieceId', params: { pieceId: id }, replace: true })
  }
  const title = reading.kind === 'song' ? reading.song.title : t('shared.title')
  return (
    <div className="flex flex-col gap-6">
      <ScreenHeader title={title} back={<BackButton />} />
      {reading.kind === 'reading' ? (
        <p role="status" className="text-muted-foreground">
          {t('shared.reading')}
        </p>
      ) : reading.kind === 'none' ? (
        <Said
          icon={Music}
          title={t('shared.none')}
          description={t('shared.noneLine')}
          quiet
          action={<ButtonLink render={<Link to="/songs" />}>{t('shared.toSongs')}</ButtonLink>}
        />
      ) : (
        <>
          <SongPreview song={reading.song} />
          <FloatingActions>
            <Fab
              label={t('shared.add')}
              icon={Plus}
              extended
              disabled={adding}
              onClick={() => add(reading.song)}
            />
          </FloatingActions>
        </>
      )}
    </div>
  )
}
