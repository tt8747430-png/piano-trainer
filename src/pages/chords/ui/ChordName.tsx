import { useNoteSpelling } from '@piano/ui/lib'
import { INVERSION_NAMES, MusicPicker } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { partsFromParams, qualityParams } from '@/shared/lib'
import {
  buildChord,
  chordInversions,
  noteFromParam,
  noteParam,
  placeChord,
  printedNote,
  printedSymbol,
  qualitySuffix,
  voicingTakesInversion,
  type ChordQuality,
  type Tone,
} from '@piano/music'
import { Picker } from '@piano/ui'
import { takesTwoHands, type ChordView } from '../model/chord-view'
import { useChordTypes } from './use-chord-types'

export function ChordName({
  chord,
  tones,
  quality,
  onChange,
}: {
  chord: ChordView
  tones: readonly Tone[]
  quality: ChordQuality | undefined
  onChange: (change: Partial<ChordView>) => void
}) {
  const { t } = useTranslation(['practice', 'music'])
  const spell = useNoteSpelling()
  const root = noteFromParam(chord.root)
  const parts = partsFromParams(chord)
  const suffix = (each: ChordQuality) => printedSymbol(qualitySuffix(each))
  const inverts =
    voicingTakesInversion(chord.voicing) &&
    !(chord.voicing === 'close' && takesTwoHands(tones.length))
  const inversions = inverts ? chordInversions(tones) : []
  const bass = (inversion: number) =>
    placeChord(tones, { inversion, bothHands: false }).rh[0]?.tone.note ?? root
  const shown = buildChord(root, parts)
  const types = useChordTypes(root)
  return (
    <div
      role="group"
      aria-label={printedNote(root) + printedSymbol(shown.suffix)}
      className="flex flex-wrap items-stretch justify-start gap-2"
    >
      <MusicPicker
        picks="note"
        naming="chord"
        look="title"
        label={t('practice:root')}
        value={root}
        onChange={(spelled) => onChange({ root: noteParam(spelled) })}
      />
      <Picker
        look="title"
        wide
        label={t('practice:chords.builder.chord')}
        value={quality ?? 'maj'}
        groups={types}
        face={(each) =>
          qualitySuffix(each) ? (
            suffix(each)
          ) : (
            <span className="text-[0.5em] text-muted-foreground">
              {t('practice:chords.builder.major')}
            </span>
          )
        }
        said={(each) => (qualitySuffix(each) ? suffix(each) : t('practice:chords.builder.major'))}
        onChange={(each) => onChange(qualityParams(each))}
      />
      {inversions.length > 1 ? (
        <Picker
          look="title"
          label={t('practice:chords.inTheBass.label')}
          value={chord.inversion}
          options={inversions.map((inversion) => ({
            value: inversion,
            label:
              inversion === 0
                ? t('music:inversionName.root')
                : t('practice:chords.inTheBass.inversion', {
                    inversion: t(`music:inversionName.${INVERSION_NAMES[inversion] ?? 'third'}`),
                    note: spell(bass(inversion)),
                  }),
          }))}
          face={(inversion) =>
            inversion === 0 ? (
              <span className="text-base text-muted-foreground">
                {t('practice:chords.inTheBass.root')}
              </span>
            ) : (
              `/${printedNote(bass(inversion))}`
            )
          }
          onChange={(inversion) => onChange({ inversion })}
        />
      ) : null}
    </div>
  )
}
