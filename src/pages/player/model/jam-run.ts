import type { StaffStep } from '@piano/music'
import type { PlayedResult, QuizAnswer, RunStep } from '@/entities/progress'
import { isRight, jamTally, type JamBar, type JamChord, type JamSetup } from '@/features/jam'
import {
  chordSkill,
  letterIndex,
  midi,
  pitchClassOf,
  spellChord,
  writtenOctave,
} from '@piano/music'

const MIDDLE_C = 60
const HIGHEST_ROOT = 67

function staffNotes(chord: JamChord): StaffStep[] {
  const pc = pitchClassOf(chord.root)
  const root = MIDDLE_C + pc > HIGHEST_ROOT ? MIDDLE_C + pc - 12 : MIDDLE_C + pc
  return spellChord(chord.root, chord.quality).map((tone) => ({
    step:
      letterIndex(tone.note.letter) +
      7 * (writtenOctave(midi(root + tone.semitones), tone.note) - 4),
    accidental: tone.note.accidental,
  }))
}

export function chordAnswer({ asked, played, mark }: JamBar): QuizAnswer | null {
  const chord = asked ?? played
  return chord && mark !== 'again'
    ? { skill: chordSkill(chord.quality), correct: isRight(mark) }
    : null
}

export function jamRun(
  bars: readonly JamBar[],
  setup: JamSetup,
  title: string,
  href: string,
): PlayedResult {
  const chords = bars.map((bar) => bar.asked ?? bar.played)
  const steps = bars.map((bar): RunStep => (isRight(bar.mark) ? 'clean' : 'slip'))
  const missed = bars.flatMap((bar, at) => (bar.mark === 'missed' ? [at] : []))
  return {
    title,
    href,
    tempo: setup.tempo,
    steps,
    ...(missed.length > 0 ? { missed } : {}),
    chords: chords.every((chord) => chord !== null) ? chords.map(staffNotes) : [],
    accuracy: jamTally(bars).accuracy,
  }
}
