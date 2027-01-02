import { useTranslation } from 'react-i18next'
import { sayUndo } from '@piano/ui'
import { relayMeter, type SheetMeter } from '@piano/music/arrangement'
import type { StyleChoice } from './band-parts'
import { watchChordTracks, type ChordTrackInHand } from './use-chord-track'

export function useRelayMeter(hand: ChordTrackInHand) {
  const { t } = useTranslation('practice')
  return (meter: SheetMeter, style?: StyleChoice) => {
    hand.edit((sheet) => relayMeter(sheet, meter), style)
    sayUndo(t('chordPlayer.laidOut', { meter }), hand.undo, watchChordTracks)
  }
}
