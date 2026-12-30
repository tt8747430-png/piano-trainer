import { unbroken, useLocale } from '@piano/ui/lib'
import { PlayButton } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import type { SharedPattern } from '@/entities/pattern'
import { entryTitles } from '@/entities/piece'
import { useSampleNote, useUnkeptPatternSample, WrittenMusic } from '@/features/playback'
import { usePlayback } from '@/shared/lib/services'

export function PatternPreview({ pattern }: { pattern: SharedPattern }) {
  const { t } = useTranslation(['songs', 'practice'])
  const locale = useLocale()
  const sample = useUnkeptPatternSample(pattern)
  const playback = usePlayback<'sample'>()
  const sounding = useSampleNote(sample, playback.handle)
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">
          {sample.piece
            ? unbroken(entryTitles(sample.piece, locale).primary)
            : t('practice:patterns.barOfC')}
        </span>
        <PlayButton
          playing={playback.playing === 'sample'}
          onPlay={() => playback.toggle('sample', () => sample.sounds)}
        >
          {t('public.play')}
        </PlayButton>
      </div>
      <div className="staff-card">
        <WrittenMusic
          size="subject"
          music={sample.music}
          tempo={sample.tempo}
          sounding={sounding}
        />
      </div>
    </div>
  )
}
