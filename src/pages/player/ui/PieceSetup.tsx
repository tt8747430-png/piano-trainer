import { Music2, Rows3 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useListFormat } from '@/shared/i18n'
import {
  choosableChordSize,
  type Piece,
  type PracticeChoice,
  defaultPattern,
} from '@/entities/piece'
import type { PatternFit } from '@/entities/pattern'
import {
  type PlayerStaves,
  type TrackChoice,
  type TrackId,
  trackOf,
  type ScoreTrack,
} from '@/features/playback'
import type { SwingFeel } from '@/shared/lib/schedule'
import { Choice, useChordSizeOptions, Labelled } from '@/shared/ui'
import {
  PatternCard,
  PlayerSetup,
  StavesSection,
  type RecordingOffset,
  type MusicPage,
  type SetupChange,
} from '@/widgets/player-setup'
import { SwingField, type PlayerControl } from '@/widgets/player'
import { PlayCards, type ArrangementChoice } from './PlayCards'

export function PieceSetup({
  piece,
  controls,
  choice,
  fit,
  swing,
  simple,
  tracks,
  staves,
  onChange,
  onStaves,
  offset,
  onSwing,
  arrangement,
}: {
  piece: Piece
  controls: ReadonlySet<PlayerControl>
  choice: PracticeChoice
  fit: PatternFit
  swing: SwingFeel | null
  simple: boolean
  tracks: readonly ScoreTrack[]
  staves: PlayerStaves
  onChange: (change: SetupChange) => void
  onStaves: (id: TrackId, change: Partial<TrackChoice>) => void
  offset?: RecordingOffset | undefined
  onSwing: (feel: SwingFeel) => void
  arrangement: ArrangementChoice | null
}) {
  const { t } = useTranslation(['player', 'music'])
  const list = useListFormat()
  const chordSize = controls.has('chordSize') ? choosableChordSize(piece) : null
  const playing = tracks.filter((track) => trackOf(staves, track.id).play)
  const pages: MusicPage[] = [
    {
      id: 'staves',
      label: t('staves.title'),
      icon: Rows3,
      value:
        playing.length === 0
          ? t('staves.none')
          : playing.length === tracks.length
            ? t('staves.all')
            : list(playing.map((track) => track.label)),
      content: (
        <StavesSection tracks={tracks} staves={staves} offset={offset} onChange={onStaves} />
      ),
    },
  ]
  if (controls.has('accompaniment'))
    pages.push({
      id: 'accompaniment',
      label: t('settingsPage.accompaniment'),
      icon: Music2,
      listed: false,
      content: (
        <Accompaniment
          chordSize={chordSize}
          choice={choice}
          simple={simple}
          swing={controls.has('swing') ? swing : null}
          onChange={onChange}
          onSwing={onSwing}
        />
      ),
    })
  return (
    <PlayerSetup figures={choice} fit={fit} onFigures={onChange} pages={pages}>
      {arrangement || controls.has('accompaniment') ? (
        <PlayCards
          arrangement={arrangement}
          own={defaultPattern(piece)}
          page={controls.has('accompaniment') ? 'accompaniment' : null}
        />
      ) : null}
    </PlayerSetup>
  )
}

function Accompaniment({
  chordSize,
  choice,
  simple,
  swing,
  onChange,
  onSwing,
}: {
  chordSize: ReturnType<typeof choosableChordSize>
  choice: PracticeChoice
  simple: boolean
  swing: SwingFeel | null
  onChange: (change: SetupChange) => void
  onSwing: (feel: SwingFeel) => void
}) {
  const { t } = useTranslation(['player', 'music'])
  const chordSizes = useChordSizeOptions()
  return (
    <>
      {chordSize ? (
        <Labelled
          label={t('music:chordSize.label')}
          info={simple ? t('simplify.chordSize') : undefined}
        >
          <Choice
            label={t('music:chordSize.label')}
            options={chordSizes}
            value={choice.chordSize ?? chordSize}
            disabled={simple}
            onChange={(next) => onChange({ chordSize: next })}
          />
        </Labelled>
      ) : null}
      <PatternCard headed={false} inversion={false}>
        {swing === null ? null : <SwingField swing={swing} onSwing={onSwing} />}
      </PatternCard>
    </>
  )
}
