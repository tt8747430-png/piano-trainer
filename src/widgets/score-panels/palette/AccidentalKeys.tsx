import type { ReactNode } from 'react'
import { MusicSign } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import type { DraftNote } from '@/entities/piece'
import {
  carriesQuarterTone,
  carriesMicrotone,
  carriesNaturalSign,
  type EditorAction,
  type NaturalSign,
  spellNotes,
  useEditorState,
  useScoreEditorContext,
} from '@/features/edit-score'
import {
  QUARTER_ACCIDENTALS,
  MICROTONES,
  type QuarterAccidental,
  type Microtone,
} from '@piano/music'
import type { SmuflName } from '@piano/ui/smufl'
import { ACCIDENTAL_EM } from './faces/key-face'
import { CommandKeys, PaletteKey } from './palette-keys'
import { useNotesToSpell } from './use-notes-chosen'

const QUARTER_PATHS: Readonly<Record<QuarterAccidental, string>> = {
  'quarter-sharp': 'M12 4v16M8 10.5l8-2M8 15.5l8-2',
  'three-quarter-sharp': 'M7 4v16M12 4v16M17 4v16M5 10.5l14-3M5 15.5l14-3',
  'quarter-flat': 'M15 3v17c-4-1-7-3-7-5.5S12 11 15 13',
  'three-quarter-flat': 'M11 3v17c-4-1-6-3-6-5.5S9 11 11 13M13 3v17c4-1 6-3 6-5.5S15 11 13 13',
}

const NATURAL_SIGNS = [
  { sign: 1, label: 'naturalSharp', drawn: ['accidentalNatural', 'accidentalSharp'] },
  { sign: -1, label: 'naturalFlat', drawn: ['accidentalNatural', 'accidentalFlat'] },
] as const satisfies readonly {
  sign: NaturalSign
  label: string
  drawn: readonly SmuflName[]
}[]

const MICROTONE_GLYPHS: Readonly<Record<Microtone, SmuflName>> = {
  'koma-sharp': 'accidentalKomaSharp',
  'bakiye-sharp': 'accidentalBakiyeSharp',
  'kucuk-mucenneb-sharp': 'accidentalKucukMucennebSharp',
  'buyuk-mucenneb-sharp': 'accidentalBuyukMucennebSharp',
  'koma-flat': 'accidentalKomaFlat',
  'bakiye-flat': 'accidentalBakiyeFlat',
  'kucuk-mucenneb-flat': 'accidentalKucukMucennebFlat',
  'buyuk-mucenneb-flat': 'accidentalBuyukMucennebFlat',
  sori: 'accidentalSori',
  koron: 'accidentalKoron',
}

interface AccidentalFace {
  readonly name: QuarterAccidental | Microtone | (typeof NATURAL_SIGNS)[number]['label']
  readonly picture: ReactNode
  readonly action: EditorAction
  readonly carriedBy: (notes: readonly DraftNote[]) => boolean
}

const NATURAL_FACES: readonly AccidentalFace[] = NATURAL_SIGNS.map(({ sign, label, drawn }) => ({
  name: label,
  picture: <MusicSign sign={drawn} em={ACCIDENTAL_EM} />,
  action: { type: 'naturalSign', sign },
  carriedBy: (notes) => carriesNaturalSign(notes, sign),
}))

const QUARTER_FACES: readonly AccidentalFace[] = QUARTER_ACCIDENTALS.map((accidental) => ({
  name: accidental,
  picture: (
    <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none">
      <path d={QUARTER_PATHS[accidental]} stroke="currentColor" strokeWidth="1.8" />
    </svg>
  ),
  action: { type: 'quarterTone', accidental },
  carriedBy: (notes) => carriesQuarterTone(notes, accidental),
}))

const MICROTONE_FACES: readonly AccidentalFace[] = MICROTONES.map((accidental) => ({
  name: accidental,
  picture: <MusicSign sign={MICROTONE_GLYPHS[accidental]} em={ACCIDENTAL_EM} />,
  action: { type: 'microtone', accidental },
  carriedBy: (notes) => carriesMicrotone(notes, accidental),
}))

const FACES = [...NATURAL_FACES, ...QUARTER_FACES, ...MICROTONE_FACES]

export function KeyAccidentalKeys() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const toSpell = useNotesToSpell()
  const carried = useEditorState(
    useShallow((state) => {
      const notes = spellNotes(state)
      return FACES.map(({ carriedBy }) => carriedBy(notes))
    }),
  )
  return (
    <>
      <CommandKeys
        commands={[
          'score/accidental-doubleFlat',
          'score/accidental-doubleSharp',
          'score/accidental-tripleFlat',
          'score/accidental-tripleSharp',
        ]}
      />
      {FACES.map(({ name, picture, action }, i) => (
        <PaletteKey
          key={name}
          label={t(`accidentals.${name}`)}
          pressed={carried[i] ?? false}
          reason={toSpell ? undefined : t('reason.chooseNote')}
          onClick={() => actions.dispatch(action)}
        >
          {picture}
        </PaletteKey>
      ))}
    </>
  )
}
