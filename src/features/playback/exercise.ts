import { FIGURES, hanonFigure, type ExerciseChoice, type ExerciseDrill } from '@/entities/exercise'
import type { Performance } from '@piano/music/arrangement'
import {
  arpeggioExercise,
  arpeggiosFromTheThird,
  contraryExercise,
  dominantScale,
  dropTwoSevenths,
  fiveFinger,
  hanon,
  innerVoice,
  intervalFigure,
  inversionsExercise,
  modes,
  rapidSwitch,
  scaleExercise,
  scaleRoutine,
  sequenceExercise,
  sixthDiminishedChords,
  sixthDiminishedScale,
  twoFiveOneScale,
} from '@/shared/lib/exercise'

export function arrangeExercise(drill: ExerciseDrill, choice: ExerciseChoice): Performance {
  const { root } = choice
  const minor = choice.tonality === 'minor'
  switch (drill) {
    case 'scale':
      return scaleExercise({
        ...choice,
        startOctaves: { rh: choice.rhOctave, lh: choice.lhOctave },
      })
    case 'thirds':
      return sequenceExercise({ ...choice, figure: intervalFigure(choice.kind, 3) })
    case 'sixths':
      return sequenceExercise({ ...choice, figure: intervalFigure(choice.kind, 6) })
    case 'groups':
      return sequenceExercise({ ...choice, figure: FIGURES[choice.figure] })
    case 'contrary':
      return contraryExercise(choice)
    case 'scale-routine':
      return scaleRoutine(choice)
    case 'arpeggio':
      return arpeggioExercise(choice)
    case 'inversions':
      return inversionsExercise(choice)
    case 'sixth-diminished':
      return sixthDiminishedScale({ root, minor, octaves: choice.octaves })
    case 'sixth-diminished-chords':
      return sixthDiminishedChords({ root, minor, voicing: choice.voicing })
    case 'dominant-scale':
      return dominantScale({ root, from: choice.from })
    case 'from-third':
      return arpeggiosFromTheThird({ root })
    case 'drop-two':
      return dropTwoSevenths({ root, inversion: choice.inversion })
    case 'two-five-one-scale':
      return twoFiveOneScale({ root })
    case 'inner-voice':
      return innerVoice({ root })
    case 'modes':
      return modes({ root })
    case 'rapid-switch':
      return rapidSwitch({ root })
    case 'pattern-shifting':
      return sequenceExercise({ root, kind: 'major', octaves: 1, figure: FIGURES[choice.figure] })
    case 'five-finger':
      return fiveFinger({ root, minor })
    case 'hanon':
      return hanon({ root, figure: hanonFigure(choice.hanon), rhythm: choice.rhythm })
  }
}
