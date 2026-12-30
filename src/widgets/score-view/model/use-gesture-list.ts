import { useTranslation } from 'react-i18next'
import { modifierCaps, useShortcuts, useShortcutsPlatform } from '@piano/ui/lib'

export function useGestureList(): void {
  const { t } = useTranslation('editor')
  const { shift, alt } = modifierCaps(useShortcutsPlatform())
  useShortcuts(t('gestures.group'), [
    { label: t('gestures.moveMark'), shown: [], drag: t('gestures.drag') },
    { label: t('gestures.attachMark'), shown: [shift], drag: t('gestures.drag') },
    { label: t('gestures.slurShape'), shown: [], drag: t('gestures.dragEnd') },
    { label: t('gestures.slurEnd'), shown: [shift], drag: t('gestures.dragEnd') },
    { label: t('gestures.beam'), shown: [], drag: t('gestures.stemToStem') },
    { label: t('gestures.unbeam'), shown: [], drag: t('gestures.stemAway') },
    { label: t('gestures.arc'), shown: [], drag: t('gestures.arcToNote') },
    { label: t('gestures.changePitch'), shown: [], drag: t('gestures.upOrDown') },
    { label: t('gestures.moveInTime'), shown: [], drag: t('gestures.sideways') },
    { label: t('gestures.flip'), shown: [], drag: t('gestures.stemAcross') },
    { label: t('gestures.hairpin'), shown: [], drag: t('gestures.wedgeToNote') },
    { label: t('gestures.tileToNote'), shown: [], drag: t('gestures.tileDrag') },
    { label: t('gestures.rest'), shown: [], drag: t('gestures.upOrDown') },
    { label: t('gestures.stemLength'), shown: [], drag: t('gestures.tipAlong') },
    { label: t('gestures.beamFlip'), shown: [], drag: t('gestures.acrossNotes') },
    { label: t('gestures.tieFlip'), shown: [], drag: t('gestures.acrossNotes') },
    { label: t('gestures.slurArch'), shown: [], drag: t('gestures.dragMiddle') },
    { label: t('gestures.tupletFlip'), shown: [], drag: t('gestures.numberAcross') },
    { label: t('gestures.crossStaff'), shown: [], drag: t('gestures.ontoStaff') },
    { label: t('gestures.copyMark'), shown: [alt], drag: t('gestures.drag') },
    { label: t('gestures.systemEnd'), shown: [], drag: t('gestures.systemEndLeft') },
    { label: t('gestures.titleBlock'), shown: [], drag: t('gestures.upOrDown') },
    { label: t('gestures.lasso'), shown: [], drag: t('gestures.lassoDrag') },
  ])
}
