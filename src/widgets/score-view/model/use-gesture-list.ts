import { useTranslation } from 'react-i18next'
import { modifierCaps, useShortcuts, useShortcutsPlatform } from '@piano/ui/lib'

export function useGestureList(): void {
  const { t } = useTranslation('editor')
  const { shift, alt } = modifierCaps(useShortcutsPlatform())
  useShortcuts(t('gestures.group'), [
    { label: t('gestures.moveMark'), shown: [t('gestures.drag')] },
    { label: t('gestures.attachMark'), shown: [shift, t('gestures.drag')] },
    { label: t('gestures.slurShape'), shown: [t('gestures.dragEnd')] },
    { label: t('gestures.slurEnd'), shown: [shift, t('gestures.dragEnd')] },
    { label: t('gestures.beam'), shown: [t('gestures.stemToStem')] },
    { label: t('gestures.unbeam'), shown: [t('gestures.stemAway')] },
    { label: t('gestures.arc'), shown: [t('gestures.arcToNote')] },
    { label: t('gestures.changePitch'), shown: [t('gestures.upOrDown')] },
    { label: t('gestures.moveInTime'), shown: [t('gestures.sideways')] },
    { label: t('gestures.flip'), shown: [t('gestures.stemAcross')] },
    { label: t('gestures.hairpin'), shown: [t('gestures.wedgeToNote')] },
    { label: t('gestures.tileToNote'), shown: [t('gestures.tileDrag')] },
    { label: t('gestures.rest'), shown: [t('gestures.upOrDown')] },
    { label: t('gestures.stemLength'), shown: [t('gestures.tipAlong')] },
    { label: t('gestures.beamFlip'), shown: [t('gestures.acrossNotes')] },
    { label: t('gestures.tieFlip'), shown: [t('gestures.acrossNotes')] },
    { label: t('gestures.slurArch'), shown: [t('gestures.dragMiddle')] },
    { label: t('gestures.tupletFlip'), shown: [t('gestures.numberAcross')] },
    { label: t('gestures.crossStaff'), shown: [t('gestures.ontoStaff')] },
    { label: t('gestures.copyMark'), shown: [alt, t('gestures.drag')] },
    { label: t('gestures.systemEnd'), shown: [t('gestures.systemEndLeft')] },
    { label: t('gestures.titleBlock'), shown: [t('gestures.upOrDown')] },
    { label: t('gestures.lasso'), shown: [t('gestures.lassoDrag')] },
  ])
}
