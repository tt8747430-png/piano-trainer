import {
  BreathMarkIcon,
  KeySignatureIcon,
  OctaveLineGlyph,
  ScaleIcon,
  SelectionBarIcon,
  SoloIcon,
  TupletGlyph,
  ViewIcon,
} from '@piano/ui/music'
import { SmuflGlyph, SmuflPath, SmuflRun, TimeSignatureSign } from '@piano/ui/smufl'
import { useTranslation } from 'react-i18next'
import { Show, Specimen } from '../Specimen'

const ICONS = { ScaleIcon, BreathMarkIcon, SoloIcon, SelectionBarIcon, ViewIcon }
const ICON_NAMES = [
  'ScaleIcon',
  'BreathMarkIcon',
  'SoloIcon',
  'SelectionBarIcon',
  'ViewIcon',
] as const

export function Signs() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="SmuflGlyph">
        <Show>
          <SmuflGlyph names="gClef" em={40} />
        </Show>
        <Show title={t('shows.severalSigns')}>
          <SmuflGlyph names={['graceNoteAcciaccaturaStemUp', 'graceNoteAcciaccaturaStemUp']} />
        </Show>
      </Specimen>
      <Specimen name="SmuflPath">
        <Show>
          <svg aria-hidden viewBox="0 0 40 60" className="h-24 fill-current">
            <SmuflPath name="gClef" x={8} y={40} space={7} />
          </svg>
        </Show>
      </Specimen>
      <Specimen name="SmuflRun">
        <Show>
          <svg aria-hidden viewBox="0 0 60 40" className="h-20 fill-current">
            <SmuflRun names={['dynamicForte', 'dynamicForte']} x={10} y={28} space={9} />
          </svg>
        </Show>
      </Specimen>
      <Specimen name="TimeSignatureSign">
        <Show>
          <svg aria-hidden viewBox="0 0 40 40" className="size-20 fill-current">
            <TimeSignatureSign count={6} unit={8} x={20} y={20} space={8} />
          </svg>
        </Show>
      </Specimen>
      <Specimen name="TupletGlyph">
        <Show>
          <TupletGlyph num={3} />
        </Show>
      </Specimen>
      <Specimen name="OctaveLineGlyph">
        <Show>
          <div className="w-14">
            <OctaveLineGlyph line="8va" />
          </div>
        </Show>
      </Specimen>
      <Specimen name="KeySignatureIcon">
        <Show>
          <KeySignatureIcon />
        </Show>
      </Specimen>
      {ICON_NAMES.map((name) => {
        const Icon = ICONS[name]
        return (
          <Specimen key={name} name={name}>
            <Show>
              <Icon aria-hidden className="size-6" />
            </Show>
          </Specimen>
        )
      })}
    </>
  )
}
