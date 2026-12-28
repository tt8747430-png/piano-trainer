import { Link } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { readProgression, type LessonBlock } from '@/entities/lesson'
import {
  ProgressionFunctions,
  progressionRow,
  ProgressionStaff,
  symbolsRow,
  useProgression,
} from '@/features/playback'
import { keyParam, numeralsParam } from '@piano/music'
import { Button, PlayButton } from '@piano/ui'
import { cn } from '@piano/ui/lib'

const soundsOnly = () => {}

export function ChordRowExample({ symbols }: { symbols: readonly string[] }) {
  const { t } = useTranslation('music')
  const chords = useMemo(() => symbolsRow(symbols), [symbols])
  const progression = useProgression({ chords, onShow: soundsOnly })
  return (
    <div className="flex items-center gap-3">
      <PlayButton
        label={t('play')}
        playing={progression.playing === 'row'}
        onPlay={progression.onPlay}
      />
      <ProgressionStaff progression={progression} />
    </div>
  )
}

export function ProgressionExample({
  block,
}: {
  block: Extract<LessonBlock, { kind: 'progression' }>
}) {
  const { t } = useTranslation(['learn', 'music'])
  const { numerals, key, size } = useMemo(() => readProgression(block), [block])
  const chords = useMemo(() => progressionRow(numerals, key, size), [numerals, key, size])
  const progression = useProgression({ chords, onShow: soundsOnly })
  const motion = block.show === 'motion'
  return (
    <div className="flex flex-col gap-3">
      <ProgressionStaff progression={progression} musicKey={key} />
      <ProgressionFunctions progression={progression} />
      <div className={cn('flex items-center gap-2', motion && 'flex-wrap')}>
        <PlayButton
          {...(motion ? { children: t('music:harmony.playChain') } : { label: t('music:play') })}
          playing={progression.playing === 'row'}
          onPlay={progression.onPlay}
        />
        <Button
          tone="outline"
          className="button-wraps"
          render={
            <Link
              to="/practice/progressions/line"
              search={{ key: keyParam(key), p: numeralsParam(numerals), size }}
            />
          }
        >
          {t('example.inProgressions')}
          <ArrowUpRight aria-hidden />
        </Button>
      </div>
    </div>
  )
}
