import type { TFunction } from 'i18next'
import {
  ANSWER_WAYS,
  BAR_NUMBER_FRAMES,
  BAR_NUMBERINGS,
  CHORD_DIAGRAMS,
  CHORD_PLACES,
  HIDE_EMPTY,
  INSTRUMENT_CHANGES,
  LAST_SYSTEMS,
  MUSIC_FONTS,
  PITCHES,
  SYSTEM_DIVIDERS,
  VOICE_RESTS,
  type fullNotation,
  type LayoutFormat,
  type layoutOf,
  type NotationRules,
} from '@/entities/piece'
import {
  DIMINISHEDS,
  HALF_DIMINISHEDS,
  CHORD_ROOTS,
  namedRoots,
  MAJOR_SEVENTHS,
  MINORS,
  type ChordPrint,
} from '@piano/music'
import {
  ACCIDENTAL_RULES,
  BEAM_GROUPINGS,
  BEAM_RESTS,
  BEAM_SLANTS,
  CHORD_ALIGNS,
  COURTESY_RULES,
  KEY_CANCELLATIONS,
  LYRICS_PLACES,
  VERSE_NUMBERS,
  PEDAL_LOOKS,
  MULTI_REST_STYLES,
  QUARTER_TONE_SIGNS,
  SLUR_CURVATURES,
  STAFF_NAME_FORMS,
  SYNCOPATIONS,
  TUPLET_BRACKETS,
  TUPLET_NUMBERS,
} from '@piano/music/notation'

export type ShownLayout = ReturnType<typeof layoutOf>['full'] & ReturnType<typeof fullNotation>

export const printedChords = (print: ChordPrint): readonly string[] => [
  `C${print.majorSeventh}7`,
  `A${print.minor}`,
  `${namedRoots('B', print.roots)}${print.diminished}`,
  `${namedRoots('B', print.roots)}${print.halfDiminished === 'ø' ? 'ø7' : 'm7♭5'}`,
]

type Look = 'field' | 'rows' | 'titledRows'

export interface LayoutChoice {
  readonly label: string
  readonly look: Look
  readonly value: string
  readonly options: readonly {
    readonly value: string
    readonly label: string
    readonly choose: () => void
  }[]
}

const choice = <V extends string>(
  look: Look,
  label: string,
  value: V,
  values: readonly V[],
  say: (value: V) => string,
  choose: (value: V) => void,
): LayoutChoice => ({
  look,
  label,
  value,
  options: values.map((each) => ({ value: each, label: say(each), choose: () => choose(each) })),
})

export function layoutChoices(
  layout: ShownLayout,
  change: (format: LayoutFormat) => void,
  changeRules: (rules: NotationRules) => void,
  t: TFunction<'editor'>,
) {
  const { staffNames, chordPrint } = layout
  const printed =
    <K extends keyof ChordPrint>(part: K, at: number) =>
    (each: ChordPrint[K]) =>
      printedChords({ ...chordPrint, [part]: each })[at] ?? each
  return {
    systemDividers: choice(
      'field',
      t('layout.systemDividers'),
      layout.systemDividers,
      SYSTEM_DIVIDERS,
      (each) => t(`layout.systemDividerChoices.${each}`),
      (systemDividers) => change({ systemDividers }),
    ),
    hideEmpty: choice(
      'rows',
      t('layout.groups.hideEmpty'),
      layout.hideEmpty,
      HIDE_EMPTY,
      (each) => t(`layout.hideEmptyChoices.${each}`),
      (hideEmpty) => change({ hideEmpty }),
    ),
    firstStaffNames: choice(
      'field',
      t('layout.staffNames.first'),
      staffNames.first,
      STAFF_NAME_FORMS,
      (each) => t(`layout.staffNames.forms.${each}`),
      (first) => change({ staffNames: { ...staffNames, first } }),
    ),
    laterStaffNames: choice(
      'field',
      t('layout.staffNames.later'),
      staffNames.later,
      STAFF_NAME_FORMS,
      (each) => t(`layout.staffNames.forms.${each}`),
      (later) => change({ staffNames: { ...staffNames, later } }),
    ),
    instrumentChanges: choice(
      'rows',
      t('layout.groups.instrumentChanges'),
      layout.instrumentChanges,
      INSTRUMENT_CHANGES,
      (each) => t(`layout.instrumentChangeChoices.${each}`),
      (instrumentChanges) => change({ instrumentChanges }),
    ),
    lastSystem: choice(
      'titledRows',
      t('layout.lastSystem'),
      layout.lastSystem,
      LAST_SYSTEMS,
      (each) => t(`layout.lastSystemChoices.${each}`),
      (lastSystem) => change({ lastSystem }),
    ),
    barNumbers: choice(
      'rows',
      t('layout.groups.barNumbers'),
      layout.barNumbers,
      BAR_NUMBERINGS,
      (each) => t(`layout.barNumberChoices.${each}`),
      (barNumbers) => change({ barNumbers }),
    ),
    barNumberFrame: choice(
      'field',
      t('layout.barNumberFrame'),
      layout.barNumberFrame,
      BAR_NUMBER_FRAMES,
      (each) => t(`layout.barNumberFrameChoices.${each}`),
      (barNumberFrame) => change({ barNumberFrame }),
    ),
    voiceRests: choice(
      'field',
      t('layout.groups.voiceRests'),
      layout.voiceRests,
      VOICE_RESTS,
      (each) => t(`layout.voiceRestChoices.${each}`),
      (voiceRests) => changeRules({ voiceRests }),
    ),
    answers: choice(
      'field',
      t('layout.answers'),
      layout.answers,
      ANSWER_WAYS,
      (each) => t(`layout.answerWays.${each}`),
      (answers) => change({ answers }),
    ),
    pitch: choice(
      'field',
      t('layout.groups.pitch'),
      layout.pitch,
      PITCHES,
      (each) => t(`layout.pitches.${each}`),
      (pitch) => change({ pitch }),
    ),
    accidentals: choice(
      'titledRows',
      t('layout.accidentalRule'),
      layout.accidentals,
      ACCIDENTAL_RULES,
      (each) => t(`layout.accidentalRuleChoices.${each}`),
      (accidentals) => changeRules({ accidentals }),
    ),
    courtesy: choice(
      'titledRows',
      t('layout.courtesy'),
      layout.courtesy,
      COURTESY_RULES,
      (each) => t(`layout.courtesyChoices.${each}`),
      (courtesy) => changeRules({ courtesy }),
    ),
    quarterTones: choice(
      'titledRows',
      t('layout.quarterTones'),
      layout.quarterTones,
      QUARTER_TONE_SIGNS,
      (each) => t(`layout.quarterToneChoices.${each}`),
      (quarterTones) => changeRules({ quarterTones }),
    ),
    keyCancellation: choice(
      'titledRows',
      t('layout.keyCancellation'),
      layout.keyCancellation,
      KEY_CANCELLATIONS,
      (each) => t(`layout.keyCancellationChoices.${each}`),
      (keyCancellation) => changeRules({ keyCancellation }),
    ),
    beams: choice(
      'titledRows',
      t('layout.beamGrouping'),
      layout.beams,
      BEAM_GROUPINGS,
      (each) => t(`layout.beamChoices.${each}`),
      (beams) => changeRules({ beams }),
    ),
    beamRests: choice(
      'titledRows',
      t('layout.beamRests'),
      layout.beamRests,
      BEAM_RESTS,
      (each) => t(`layout.beamRestChoices.${each}`),
      (beamRests) => changeRules({ beamRests }),
    ),
    syncopations: choice(
      'titledRows',
      t('layout.syncopations'),
      layout.syncopations,
      SYNCOPATIONS,
      (each) => t(`layout.syncopationChoices.${each}`),
      (syncopations) => changeRules({ syncopations }),
    ),
    tupletNumber: choice(
      'titledRows',
      t('layout.tupletNumber'),
      layout.tupletNumber,
      TUPLET_NUMBERS,
      (each) => t(`layout.tupletNumberChoices.${each}`),
      (tupletNumber) => changeRules({ tupletNumber }),
    ),
    tupletBracket: choice(
      'titledRows',
      t('layout.tupletBracket'),
      layout.tupletBracket,
      TUPLET_BRACKETS,
      (each) => t(`layout.tupletBracketChoices.${each}`),
      (tupletBracket) => changeRules({ tupletBracket }),
    ),
    chordPlace: choice(
      'field',
      t('layout.chordPlace'),
      layout.chordPlace,
      CHORD_PLACES,
      (each) => t(`layout.chordPlaceChoices.${each}`),
      (chordPlace) => change({ chordPlace }),
    ),
    chordDiagrams: choice(
      'field',
      t('layout.chordDiagrams'),
      layout.chordDiagrams,
      CHORD_DIAGRAMS,
      (each) => t(`layout.chordDiagramChoices.${each}`),
      (chordDiagrams) => change({ chordDiagrams }),
    ),
    chordAlign: choice(
      'field',
      t('layout.chordAlign'),
      layout.chordAlign,
      CHORD_ALIGNS,
      (each) => t(`layout.chordAlignChoices.${each}`),
      (chordAlign) => changeRules({ chordAlign }),
    ),
    majorSeventh: choice(
      'field',
      t('layout.chordPrint.majorSeventh'),
      chordPrint.majorSeventh,
      MAJOR_SEVENTHS,
      printed('majorSeventh', 0),
      (majorSeventh) => change({ chordPrint: { ...chordPrint, majorSeventh } }),
    ),
    minor: choice(
      'field',
      t('layout.chordPrint.minor'),
      chordPrint.minor,
      MINORS,
      printed('minor', 1),
      (minor) => change({ chordPrint: { ...chordPrint, minor } }),
    ),
    diminished: choice(
      'field',
      t('layout.chordPrint.diminished'),
      chordPrint.diminished,
      DIMINISHEDS,
      printed('diminished', 2),
      (diminished) => change({ chordPrint: { ...chordPrint, diminished } }),
    ),
    halfDiminished: choice(
      'field',
      t('layout.chordPrint.halfDiminished'),
      chordPrint.halfDiminished,
      HALF_DIMINISHEDS,
      printed('halfDiminished', 3),
      (halfDiminished) => change({ chordPrint: { ...chordPrint, halfDiminished } }),
    ),
    chordRoots: choice(
      'field',
      t('layout.chordPrint.roots'),
      chordPrint.roots,
      CHORD_ROOTS,
      (each) => `${namedRoots('B', each)}, ${namedRoots('B♭', each)}`,
      (roots) => change({ chordPrint: { ...chordPrint, roots } }),
    ),
    lyricsPlace: choice(
      'field',
      t('layout.lyricsPlace'),
      layout.lyricsPlace,
      LYRICS_PLACES,
      (each) => t(`layout.lyricsPlaceChoices.${each}`),
      (lyricsPlace) => change({ lyricsPlace }),
    ),
    verseNumbers: choice(
      'titledRows',
      t('layout.verseNumbers'),
      layout.verseNumbers,
      VERSE_NUMBERS,
      (each) => t(`layout.verseNumberChoices.${each}`),
      (verseNumbers) => change({ verseNumbers }),
    ),
    pedalLook: choice(
      'titledRows',
      t('layout.pedalLook'),
      layout.pedalLook,
      PEDAL_LOOKS,
      (each) => t(`layout.pedalLookChoices.${each}`),
      (pedalLook) => change({ pedalLook }),
    ),
    font: choice(
      'rows',
      t('layout.groups.font'),
      layout.font,
      MUSIC_FONTS,
      (each) => each,
      (font) => change({ font }),
    ),
    beamSlant: choice(
      'titledRows',
      t('layout.beamSlant'),
      layout.beamSlant,
      BEAM_SLANTS,
      (each) => t(`layout.beamSlantChoices.${each}`),
      (beamSlant) => changeRules({ beamSlant }),
    ),
    slurCurvature: choice(
      'titledRows',
      t('layout.slurCurvature'),
      layout.slurCurvature,
      SLUR_CURVATURES,
      (each) => t(`layout.slurCurvatureChoices.${each}`),
      (slurCurvature) => changeRules({ slurCurvature }),
    ),
    multiRestStyle: choice(
      'titledRows',
      t('layout.multiRestStyle'),
      layout.multiRestStyle,
      MULTI_REST_STYLES,
      (each) => t(`layout.multiRestStyleChoices.${each}`),
      (multiRestStyle) => changeRules({ multiRestStyle }),
    ),
  }
}
