import { useId, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { ExampleKeyboard } from './ExampleKeyboard'
import { useScaleName } from '@/shared/i18n'
import { noteFromParam, type NoteParam, type ScaleKind } from '@piano/music'
import { runSounds } from '@/shared/lib/schedule'
import { usePlayback } from '@/shared/lib/services'
import { PlayButton } from '@piano/ui'
import { RUN_TEMPO } from '../model/example-sounds'
import { scaleExample } from '../model/scale-example'

export function ScaleExample({ root, kind }: { root: NoteParam; kind: ScaleKind }) {
  const { t } = useTranslation('music')
  const scaleName = useScaleName()
  const captionId = useId()
  const playback = usePlayback<'run'>()
  const tonic = useMemo(() => noteFromParam(root), [root])
  const example = useMemo(() => scaleExample(tonic, kind), [tonic, kind])
  return (
    <figure aria-labelledby={captionId} className="mt-2 flex flex-col gap-1">
      <div className="flex min-h-11 items-center justify-between gap-2">
        <figcaption id={captionId} className="font-sans text-lg font-semibold">
          {scaleName(tonic, kind)}
        </figcaption>
        <PlayButton
          label={t('play')}
          playing={playback.playing === 'run'}
          onPlay={() => playback.toggle('run', () => runSounds(example.music, RUN_TEMPO))}
        />
      </div>
      <ExampleKeyboard shown={example.shown} />
    </figure>
  )
}
