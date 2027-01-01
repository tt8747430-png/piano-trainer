import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@piano/ui'
import type { NextSong } from '../model/use-next-song'

export function NextSongButton({ song }: { song: NextSong }) {
  const { t } = useTranslation('player')
  return (
    <Button tone="outline" size="large" className="max-w-full" onClick={song.open}>
      <span className="truncate">{t('nextSong.named', { title: song.title })}</span>
      <ArrowRight data-icon="inline-end" aria-hidden />
    </Button>
  )
}
