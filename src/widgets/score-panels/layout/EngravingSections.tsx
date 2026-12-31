import { useTranslation } from 'react-i18next'
import { useScoreEditorContext } from '@/features/edit-score'
import { fullPlayback, PLAYBACK_MEASURES, PLAYBACK_RANGE } from '@piano/music/arrangement'
import { Slider } from '@piano/ui'
import { useLayoutEdit, useRounded } from './layout-edit'
import { LayoutChoices, LayoutMeasures, LayoutSection } from './LayoutSection'

export function LinesSection() {
  const { said } = useLayoutEdit()
  return (
    <LayoutSection id="engraving" value={`${said('beamSlant')} · ${said('slurCurvature')}`}>
      <LayoutMeasures
        of={[
          'stemThickness',
          'tieThickness',
          'slurThickness',
          'graceScale',
          'ledgerThickness',
          'ledgerLength',
          'barlineThickness',
          'endingLineThickness',
          'staffLineThickness',
          'bracketThickness',
        ]}
      />
      <LayoutChoices of={['beamSlant', 'slurCurvature', 'multiRestStyle']} />
    </LayoutSection>
  )
}

export function MarkPlacementSection() {
  const { t } = useTranslation('editor')
  const { layout } = useLayoutEdit()
  const rounded = useRounded()
  return (
    <LayoutSection
      id="markPlacement"
      value={`${rounded(layout.dynamicsDistance)} ${t('layout.units.spaces')}`}
    >
      <LayoutMeasures
        of={[
          'articulationDistance',
          'dynamicsDistance',
          'hairpinThickness',
          'hairpinOpening',
          'fingeringSize',
        ]}
      />
      <LayoutChoices of={['pedalLook']} />
    </LayoutSection>
  )
}

export function PlaybackSection() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const { playback } = useLayoutEdit().draft
  const rounded = useRounded()
  const heard = fullPlayback(playback)
  const percent = t('layout.units.percent')
  return (
    <LayoutSection id="playback" value={`${rounded(heard.dynamicRange)} ${percent}`}>
      {PLAYBACK_MEASURES.map((measure) => (
        <Slider
          key={measure}
          label={t(`layout.playbackMeasures.${measure}`)}
          unit={percent}
          {...PLAYBACK_RANGE[measure]}
          value={heard[measure]}
          onCommit={(value) =>
            actions.dispatch({ type: 'playback', playback: { ...playback, [measure]: value } })
          }
        />
      ))}
    </LayoutSection>
  )
}
