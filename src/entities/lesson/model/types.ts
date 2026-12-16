import { isRecord } from '@/shared/lib'
import type { ArpeggioQuality, ExerciseId } from '@/entities/exercise/@x/lesson'
import type { PatternId } from '@/entities/pattern/@x/lesson'
import type { PieceId } from '@/entities/piece/@x/lesson'
import type { LocalText } from '@/shared/i18n'
import type { BlockStyle } from '@/shared/lib/style'
import type {
  ChordQuality,
  Inversion,
  Key,
  KeyWalk,
  ChordSize,
  ReferenceInterval,
  ScaleKind,
  SpelledNote,
  TensionChord,
} from '@/shared/lib/music'
import type { StaffId } from '@/shared/lib/notation'
import type { NoteLineMeter, WrittenVoicing } from '@/shared/lib/schedule'

export interface LessonProgression {
  readonly numerals: string
  readonly key: Key
  readonly size?: ChordSize
}

export type LessonAnswer =
  | { readonly chord: string }
  | { readonly notes: readonly string[]; readonly rising?: true; readonly falling?: never }
  | { readonly notes: readonly string[]; readonly falling: true; readonly rising?: never }

export type LessonLink =
  | { readonly opens: 'chords'; readonly chord: string }
  | {
      readonly opens: 'scales'
      readonly root: SpelledNote
      readonly scale: ScaleKind
      readonly show?: 'scale' | 'chords'
    }
  | { readonly opens: 'key'; readonly key: Key }
  | { readonly opens: 'intervals'; readonly root?: SpelledNote }
  | { readonly opens: 'tensions'; readonly chord: TensionChord; readonly root?: SpelledNote }
  | { readonly opens: 'lesson'; readonly lesson: string }
  | ({ readonly opens: 'progressions' } & LessonProgression)
  | {
      readonly opens: 'between'
      readonly key: Key
      readonly from: string
      readonly to: string
    }
  | { readonly opens: 'song-chords'; readonly chords: string }
  | { readonly opens: 'piece'; readonly piece: PieceId; readonly pattern?: PatternId }
  | {
      readonly opens: 'exercise'
      readonly exercise: ExerciseId
      readonly root?: SpelledNote
      readonly quality?: ArpeggioQuality
      readonly kind?: ScaleKind
    }
  | { readonly opens: 'quiz'; readonly trainer: string; readonly drill?: string }
  | ({ readonly opens: 'player' } & LessonProgression & {
        readonly walk?: KeyWalk
        readonly inversion?: Inversion
      })

export type LessonBlock = (
  | { readonly kind: 'text'; readonly lead?: LocalText; readonly text: LocalText }
  | { readonly kind: 'steps'; readonly steps: readonly LocalText[] }
  | { readonly kind: 'note'; readonly text: LocalText; readonly rule?: LocalText }
  | {
      readonly kind: 'chords'
      readonly symbols: readonly string[]
      readonly apart?: true
      readonly melody?: SpelledNote
    }
  | { readonly kind: 'grid'; readonly quality: ChordQuality }
  | { readonly kind: 'scale'; readonly root: SpelledNote; readonly scale: ScaleKind }
  | { readonly kind: 'interval'; readonly root: SpelledNote; readonly interval: ReferenceInterval }
  | {
      readonly kind: 'notes'
      readonly clef: StaffId
      readonly notes: string
      readonly bass?: string
      readonly meter?: NoteLineMeter
      readonly key?: Key
    }
  | {
      readonly kind: 'voicings'
      readonly voicings: readonly WrittenVoicing[]
      readonly key?: Key
      readonly satb?: true
    }
  | { readonly kind: 'pattern'; readonly pattern: PatternId; readonly piece: PieceId }
  | ({ readonly kind: 'progression'; readonly show?: 'motion' } & LessonProgression)
  | { readonly kind: 'variants'; readonly variants: readonly LessonVariant[] }
  | { readonly kind: 'question'; readonly ask: LocalText; readonly answer: LessonAnswer }
  | { readonly kind: 'link'; readonly title: LocalText; readonly target: LessonLink }
  | { readonly kind: 'image'; readonly src: string; readonly alt: LocalText }
) & {
  readonly style?: BlockStyle
}

export type VariantExample = Extract<LessonBlock, { kind: 'progression' | 'voicings' | 'chords' }>

export interface LessonVariant {
  readonly label: LocalText
  readonly caption: LocalText
  readonly text?: LocalText
  readonly example: VariantExample
}

export interface LessonSection {
  readonly heading: LocalText
  readonly blocks: readonly LessonBlock[]
  readonly takeaway?: LocalText
  readonly style?: BlockStyle
  readonly takeawayStyle?: BlockStyle
}

export interface Lesson {
  readonly id: string
  readonly title: LocalText
  readonly summary: LocalText
  readonly sections: readonly LessonSection[]
  readonly after?: readonly string[]
}

export const blankLesson = (id: string, name = ''): Lesson => ({
  id,
  title: { en: name, ru: '' },
  summary: { en: '', ru: '' },
  sections: [{ heading: { en: '', ru: '' }, blocks: [] }],
})

export function updatesLesson(id: string, body: unknown): body is Lesson {
  if (!isRecord(body)) return false
  const lesson = body
  return (
    lesson.id === id &&
    typeof lesson.title === 'object' &&
    typeof lesson.summary === 'object' &&
    Array.isArray(lesson.sections) &&
    lesson.sections.every(
      (section) => typeof section === 'object' && section !== null && Array.isArray(section.blocks),
    )
  )
}
