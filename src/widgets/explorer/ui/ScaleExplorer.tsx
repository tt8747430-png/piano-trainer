import { useKeyName } from '@piano/ui/lib'
import { useScaleName } from '@/shared/i18n'
import { noteFromParam, placeScale } from '@piano/music'
import { walkSounds } from '@/shared/lib/schedule'
import { usePlay } from '@/shared/lib/services'
import { keyOfScale } from '../model/scale-key'
import type { ScaleView } from '../model/scale-view'
import { ScaleSettingsProvider, type ScaleSettingsSheet } from '../model/settings-sheet'
import { RunView } from './RunView'
import { ScaleChoice } from './ScaleChoice'

const CHOSEN_TEMPO = 360

export function ScaleExplorer({
  scale,
  onChange,
  settings,
}: {
  scale: ScaleView
  onChange: (change: Partial<ScaleView>) => void
  settings: ScaleSettingsSheet
}) {
  const scaleName = useScaleName()
  const keyName = useKeyName()
  const play = usePlay()
  const root = noteFromParam(scale.root)
  const musicKey = keyOfScale(scale.root, scale.kind)
  const choose = (change: Partial<ScaleView>) => {
    onChange(change)
    const keys = placeScale(noteFromParam(change.root ?? scale.root), change.kind ?? scale.kind, 0)
    play(
      walkSounds(
        keys.map((key) => [key.midi]),
        { arpeggio: false, tempo: CHOSEN_TEMPO },
      ),
    )
  }
  return (
    <ScaleSettingsProvider value={settings}>
      <RunView
        scale={scale}
        onChange={onChange}
        choice={
          <ScaleChoice
            scale={scale}
            name={
              musicKey
                ? keyName({ tonic: root, minor: musicKey.minor })
                : scaleName(root, scale.kind)
            }
            onChange={choose}
          />
        }
      />
    </ScaleSettingsProvider>
  )
}
