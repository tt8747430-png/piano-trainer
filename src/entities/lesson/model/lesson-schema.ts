import * as v from 'valibot'
import { ARPEGGIO_QUALITIES } from '@/entities/exercise/@x/lesson'
import {
  blockStyle,
  chordQuality,
  chordSize,
  filledText,
  inversion,
  key,
  keyWalk,
  list,
  noteLineMeter,
  parseRow,
  referenceInterval,
  scaleKind,
  spelledNote,
  staffId,
  tensionChord,
  textFor,
  writtenVoicing,
  type Parsed,
} from '@/shared/lib/schema'

const patternId = filledText
const style = v.optional(blockStyle)

function lessonSchemas(published: boolean) {
  const text = textFor(published)
  const progression = {
    numerals: v.string(),
    key,
    size: v.optional(chordSize),
  }
  const listen = v.optional(v.literal(true))
  const progressionBlock = v.strictObject({
    kind: v.literal('progression'),
    show: v.optional(v.literal('motion')),
    ...progression,
    listen,
    style,
  })
  const voicingsBlock = v.strictObject({
    kind: v.literal('voicings'),
    voicings: list(writtenVoicing),
    key: v.optional(key),
    satb: v.optional(v.literal(true)),
    style,
  })
  const chordsBlock = v.strictObject({
    kind: v.literal('chords'),
    symbols: list(v.string()),
    apart: v.optional(v.literal(true)),
    melody: v.optional(spelledNote),
    listen,
    style,
  })
  const example = v.variant('kind', [progressionBlock, voicingsBlock, chordsBlock])
  const variant = v.strictObject({
    label: text,
    caption: text,
    text: v.optional(text),
    example,
  })
  const answer = v.union([
    v.strictObject({ chord: v.string() }),
    v.strictObject({
      notes: list(v.string()),
      rising: v.optional(v.literal(true)),
      falling: v.optional(v.never()),
    }),
    v.strictObject({
      notes: list(v.string()),
      falling: v.literal(true),
      rising: v.optional(v.never()),
    }),
  ])
  const link = v.variant('opens', [
    v.strictObject({ opens: v.literal('chords'), chord: v.string() }),
    v.strictObject({
      opens: v.literal('scales'),
      root: spelledNote,
      scale: scaleKind,
      show: v.optional(v.picklist(['scale', 'chords'])),
    }),
    v.strictObject({ opens: v.literal('key'), key }),
    v.strictObject({ opens: v.literal('intervals'), root: v.optional(spelledNote) }),
    v.strictObject({
      opens: v.literal('tensions'),
      chord: tensionChord,
      root: v.optional(spelledNote),
    }),
    v.strictObject({ opens: v.literal('lesson'), lesson: v.string() }),
    v.strictObject({ opens: v.literal('progressions'), ...progression }),
    v.strictObject({
      opens: v.literal('between'),
      key,
      from: v.string(),
      to: v.string(),
    }),
    v.strictObject({ opens: v.literal('song-chords'), chords: v.string() }),
    v.strictObject({
      opens: v.literal('piece'),
      piece: v.string(),
      pattern: v.optional(patternId),
    }),
    v.strictObject({
      opens: v.literal('exercise'),
      exercise: filledText,
      root: v.optional(spelledNote),
      quality: v.optional(v.picklist(ARPEGGIO_QUALITIES)),
      kind: v.optional(scaleKind),
    }),
    v.strictObject({
      opens: v.literal('quiz'),
      trainer: v.string(),
      drill: v.optional(v.string()),
    }),
    v.strictObject({
      opens: v.literal('player'),
      ...progression,
      walk: v.optional(keyWalk),
      inversion: v.optional(inversion),
    }),
  ])
  const block = v.variant('kind', [
    v.strictObject({ kind: v.literal('text'), lead: v.optional(text), text, style }),
    v.strictObject({ kind: v.literal('subheading'), text, style }),
    v.strictObject({ kind: v.literal('steps'), steps: list(text), style }),
    v.strictObject({ kind: v.literal('bullets'), bullets: list(text), style }),
    v.strictObject({ kind: v.literal('table'), rows: list(list(textFor(false))), style }),
    v.strictObject({ kind: v.literal('note'), text, rule: v.optional(text), style }),
    chordsBlock,
    v.strictObject({ kind: v.literal('grid'), quality: chordQuality, style }),
    v.strictObject({
      kind: v.literal('scale'),
      root: spelledNote,
      scale: scaleKind,
      listen,
      style,
    }),
    v.strictObject({
      kind: v.literal('interval'),
      root: spelledNote,
      interval: referenceInterval,
      listen,
      style,
    }),
    v.strictObject({
      kind: v.literal('notes'),
      clef: staffId,
      notes: v.string(),
      bass: v.optional(v.string()),
      meter: v.optional(noteLineMeter),
      key: v.optional(key),
      listen,
      style,
    }),
    voicingsBlock,
    v.strictObject({ kind: v.literal('pattern'), pattern: patternId, piece: v.string(), style }),
    progressionBlock,
    v.strictObject({ kind: v.literal('variants'), variants: list(variant), style }),
    v.strictObject({ kind: v.literal('question'), ask: text, answer, style }),
    v.strictObject({ kind: v.literal('link'), title: text, target: link, style }),
    v.strictObject({ kind: v.literal('image'), src: v.string(), alt: text, style }),
  ])
  const section = v.strictObject({
    heading: text,
    blocks: list(block),
    takeaway: v.optional(text),
    style,
    takeawayStyle: style,
  })
  const lesson = v.strictObject({
    id: v.string(),
    title: text,
    summary: text,
    sections: list(section),
    after: v.optional(list(v.string())),
  })
  return { answer, block, example, link, lesson, about: list(section), section, variant }
}

const published = lessonSchemas(true)
const drafted = lessonSchemas(false)

export const lessonSchema = published.lesson
export const aboutSchema = { published: published.about, drafted: drafted.about }

export type Lesson = v.InferOutput<typeof published.lesson>
export type LessonSection = v.InferOutput<typeof published.section>
export type LessonBlock = v.InferOutput<typeof published.block>
export type LessonLink = v.InferOutput<typeof published.link>
export type LessonAnswer = v.InferOutput<typeof published.answer>
export type LessonVariant = v.InferOutput<typeof published.variant>
export type VariantExample = v.InferOutput<typeof published.example>
export type About = v.InferOutput<typeof published.about>

export const parseLesson = (id: string, body: unknown): Parsed<Lesson> =>
  parseRow(published.lesson, id, body)

export const parseLessonDraft = (id: string, body: unknown): Parsed<Lesson> =>
  parseRow(drafted.lesson, id, body)
