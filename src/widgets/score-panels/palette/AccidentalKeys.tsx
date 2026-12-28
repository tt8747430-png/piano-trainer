import { MusicSign } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import {
  carriesQuarterTone,
  carriesMicrotone,
  carriesNaturalSign,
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

function NaturalSignKeys() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const spelt = useEditorState((state) => spellNotes(state).length > 0)
  const carried = useEditorState(
    useShallow((state) => {
      const notes = spellNotes(state)
      return NATURAL_SIGNS.map(({ sign }) => carriesNaturalSign(notes, sign))
    }),
  )
  return NATURAL_SIGNS.map(({ sign, label, drawn }, i) => (
    <PaletteKey
      key={label}
      label={t(`accidentals.${label}`)}
      pressed={carried[i] ?? false}
      reason={spelt ? undefined : t('reason.chooseNote')}
      onClick={() => actions.dispatch({ type: 'naturalSign', sign })}
    >
      <MusicSign sign={drawn} em={ACCIDENTAL_EM} />
    </PaletteKey>
  ))
}

function QuarterToneKeys() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const spelt = useEditorState((state) => spellNotes(state).length > 0)
  const carried = useEditorState(
    useShallow((state) => {
      const notes = spellNotes(state)
      return QUARTER_ACCIDENTALS.map((kind) => carriesQuarterTone(notes, kind))
    }),
  )
  return QUARTER_ACCIDENTALS.map((kind, i) => (
    <PaletteKey
      key={kind}
      label={t(`accidentals.${kind}`)}
      pressed={carried[i] ?? false}
      reason={spelt ? undefined : t('reason.chooseNote')}
      onClick={() => actions.dispatch({ type: 'quarterTone', accidental: kind })}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none">
        <path d={QUARTER_PATHS[kind]} stroke="currentColor" strokeWidth="1.8" />
      </svg>
    </PaletteKey>
  ))
}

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

function MicrotoneKeys() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const spelt = useEditorState((state) => spellNotes(state).length > 0)
  const carried = useEditorState(
    useShallow((state) => {
      const notes = spellNotes(state)
      return MICROTONES.map((kind) => carriesMicrotone(notes, kind))
    }),
  )
  return MICROTONES.map((kind, i) => (
    <PaletteKey
      key={kind}
      label={t(`accidentals.${kind}`)}
      pressed={carried[i] ?? false}
      reason={spelt ? undefined : t('reason.chooseNote')}
      onClick={() => actions.dispatch({ type: 'microtone', accidental: kind })}
    >
      <MusicSign sign={MICROTONE_GLYPHS[kind]} em={ACCIDENTAL_EM} />
    </PaletteKey>
  ))
}

export function KeyAccidentalKeys() {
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
      <NaturalSignKeys />
      <QuarterToneKeys />
      <MicrotoneKeys />
    </>
  )
}
