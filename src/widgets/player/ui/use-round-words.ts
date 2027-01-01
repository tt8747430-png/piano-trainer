import { unbroken, useKeyName, useLocale, useNoteSpelling, useNoteName } from '@piano/ui/lib'
import { INVERSION_NAMES, useOctaveShift } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import {
  CADENCES,
  cadenceNumerals,
  signatureOption,
  termMeaning,
  whyAnswer,
  type ChoiceQuestion,
  type Question,
} from '@/features/trainer'
import { glossarySections } from '@/entities/document'
import { localText, useScaleName, useQualityName, useScaleKindName } from '@/shared/i18n'
import {
  CHORD_QUALITIES,
  INTERVAL_GROUPS,
  parseKey,
  type Key,
  type Midi,
  parseNoteName,
  printedSymbol,
  SCALE_KINDS,
  type SpelledNote,
  writtenOctave,
} from '@piano/music'
import { onOneLine, wholeName } from '../model/whole-name'

const STEPS = ['1', '2', '3', '4'] as const
const PLACES = [
  'line',
  'space',
  'under',
  'over',
  'ledgerBelow',
  'byLedgerBelow',
  'ledgerAbove',
  'byLedgerAbove',
] as const
const CLEFS = ['treble', 'bass'] as const
const SIGNS = ['sharps', 'flats'] as const
const REFERENCE_INTERVALS = [...INTERVAL_GROUPS.simple, ...INTERVAL_GROUPS.compound]

const idOf = <T extends string>(values: readonly T[], raw: string, none: T): T =>
  values.find((value) => value === raw) ?? none

const COUNT = /^(\d)(♯|♭)$/

const progressionLine = (line: string) => line.split(' ').join('–')

export function useRoundWords() {
  const { t } = useTranslation(['quiz', 'music'])
  const nameScale = useScaleKindName()
  const nameQuality = useQualityName()
  const nameScaleOn = useScaleName()
  const nameKey = useKeyName()
  const scaleName = (...on: Parameters<typeof nameScaleOn>) => wholeName(nameScaleOn(...on))
  const keyName = (key: Key) => onOneLine(nameKey(key))
  const nameNote = useNoteName()
  const shift = useOctaveShift()
  const spell = useNoteSpelling()
  const locale = useLocale()
  const termIn = (id: string) => {
    const written = glossarySections().find((section) => section.id === id)
    if (!written) return { name: id, text: '', asked: '' }
    const text = written.text ? localText(written.text, locale) : ''
    return {
      name: localText(written.heading, locale),
      text: unbroken(text),
      asked: unbroken(termMeaning([written.heading.en, written.heading.ru], text)),
    }
  }
  const pitchName = (key: Midi, note: SpelledNote) =>
    `${spell(note)}${writtenOctave(key, note) + shift}`

  const signatureCount = (option: string) => {
    const match = COUNT.exec(option)
    if (!match) return t('quiz:signature.none')
    const count = Number(match[1])
    return match[2] === '♯'
      ? t('quiz:signature.sharps', { count })
      : t('quiz:signature.flats', { count })
  }

  const signatureSaid = (key: Key) => {
    const option = signatureOption(key)
    return COUNT.test(option) ? signatureCount(option) : t('quiz:signature.noneSaid')
  }

  const prompt = (question: Question): string => {
    switch (question.mode) {
      case 'build-chord':
        if (question.cadence) {
          const { cadence, key, at } = question.cadence
          const words = {
            cadence: t(`quiz:cadence.${cadence}`),
            key: onOneLine(keyName(key)),
          }
          const chord =
            at === 0
              ? t('quiz:prompt.playCadenceBefore', words)
              : t('quiz:prompt.playCadenceLast', words)
          return question.inversion === null
            ? chord
            : t('quiz:prompt.inPosition', {
                prompt: chord,
                context: INVERSION_NAMES[question.inversion] ?? 'root',
              })
        }
        return question.inversion === null
          ? t('quiz:prompt.buildChord', { symbol: printedSymbol(question.symbol) })
          : t('quiz:prompt.buildChordIn', {
              symbol: printedSymbol(question.symbol),
              position: t(`music:inversionName.${INVERSION_NAMES[question.inversion] ?? 'root'}`),
            })
      case 'name-chord':
        return question.heard ? t('quiz:prompt.hearChord') : t('quiz:prompt.nameChord')
      case 'chord-card':
        return question.show === 'name' ? answer(question) : t('quiz:prompt.nameChord')
      case 'build-scale':
        return t('quiz:prompt.buildScale', { scale: scaleName(question.root, question.kind) })
      case 'name-interval':
        return question.heard ? t('quiz:prompt.hearInterval') : t('quiz:prompt.nameInterval')
      case 'interval-card':
        return question.show === 'name' ? answer(question) : t('quiz:prompt.nameInterval')
      case 'build-interval':
        return t('quiz:prompt.buildInterval', {
          interval: t(`music:interval.${question.interval}.name`).toLowerCase(),
          note: nameNote(question.lowNote),
        })
      case 'name-scale':
        return t('quiz:prompt.nameScale')
      case 'read-note':
        return t('quiz:prompt.readNote')
      case 'key-signature':
        return question.ask === 'count'
          ? t('quiz:prompt.signatureCount', { key: onOneLine(keyName(question.key)) })
          : question.key.minor
            ? t('quiz:prompt.signatureMinor')
            : t('quiz:prompt.signatureMajor')
      case 'key-degrees':
        return t('quiz:prompt.keyDegrees', { key: onOneLine(keyName(question.key)) })
      case 'chord-role':
        return t('quiz:prompt.chordRole', { key: onOneLine(keyName(question.key)) })
      case 'name-progression':
        return t('quiz:prompt.nameProgression', { key: onOneLine(keyName(question.key)) })
      case 'name-cadence':
        return question.heard
          ? t('quiz:prompt.hearCadence', { key: onOneLine(keyName(question.key)) })
          : t('quiz:prompt.nameCadence', { key: onOneLine(keyName(question.key)) })
      case 'cadence-card':
        return question.show === 'name'
          ? answer(question)
          : t('quiz:prompt.nameCadence', { key: onOneLine(keyName(question.key)) })
      case 'name-term':
        return termIn(question.term).asked
    }
  }

  const options = (question: ChoiceQuestion): { value: string; label: string }[] => {
    switch (question.mode) {
      case 'name-interval':
        return question.options.map((value) => ({
          value,
          label: t(`music:interval.${value}.name`),
        }))
      case 'name-scale':
        return question.options.map((value) => ({ value, label: nameScale(value) }))
      case 'key-signature':
        return question.options.map((value) => {
          const key = question.ask === 'name' ? parseKey(value) : null
          return { value, label: key ? keyName(key) : signatureCount(value) }
        })
      case 'name-chord':
        return question.options.map((value) => ({ value, label: printedSymbol(value) }))
      case 'chord-role':
        return question.options.map((value) => ({ value, label: value }))
      case 'name-progression':
        return question.options.map((value) => ({ value, label: progressionLine(value) }))
      case 'name-cadence':
        return question.options.map((value) => ({ value, label: t(`quiz:cadence.${value}`) }))
      case 'name-term':
        return question.options.map((value) => ({ value, label: termIn(value).name }))
    }
  }

  function answer(question: Question): string {
    switch (question.mode) {
      case 'name-cadence':
      case 'cadence-card':
        return t('quiz:prompt.cadenceCard', {
          cadence: t(`quiz:cadence.${question.cadence}`),
          key: onOneLine(keyName(question.key)),
          numerals: onOneLine(cadenceNumerals(question.voicing)),
        })
      case 'build-chord':
        if (question.cadence)
          return `${printedSymbol(question.symbol)} · ${onOneLine(cadenceNumerals(question.cadence.voicing))}`
        return `${printedSymbol(question.symbol)} · ${nameQuality(question.quality)}`
      case 'name-chord':
      case 'chord-card':
        return `${printedSymbol(question.symbol)} · ${nameQuality(question.quality)}`
      case 'build-scale':
      case 'name-scale':
        return scaleName(question.root, question.kind)
      case 'read-note':
        return pitchName(question.key, question.spelled)
      case 'key-degrees':
        return keyName(question.key)
      case 'key-signature':
        return t('quiz:prompt.signatureOf', {
          key: onOneLine(keyName(question.key)),
          signature: signatureSaid(question.key),
        })
      case 'chord-role':
        return `${question.numeral} · ${keyName(question.key)}`
      case 'name-progression':
        return `${progressionLine(question.line)} · ${keyName(question.key)}`
      case 'name-interval':
      case 'build-interval':
      case 'interval-card':
        return t('quiz:intervalAnswer', {
          interval: t(`music:interval.${question.interval}.name`),
          low: nameNote(question.lowNote),
          high: nameNote(question.highNote),
        })
      case 'name-term':
        return termIn(question.term).name
    }
  }

  function correction(question: Question): string {
    switch (question.mode) {
      case 'name-interval':
        return t(`music:interval.${question.interval}.name`).toLowerCase()
      case 'build-interval':
        return pitchName(question.high, question.highNote)
      case 'build-chord':
      case 'build-scale': {
        const said = whyAnswer(question, shift, spell).values.notes
        return typeof said === 'string' && said !== '' ? said : answer(question)
      }
      case 'key-degrees':
        return question.notes.map((tone) => spell(tone.note)).join(' ')
      case 'key-signature':
        return question.ask === 'name' ? keyName(question.key) : signatureSaid(question.key)
      case 'chord-role':
        return question.numeral
      case 'name-progression':
        return progressionLine(question.line)
      case 'name-cadence':
        return `${t(`quiz:cadence.${question.cadence}`)} · ${onOneLine(cadenceNumerals(question.voicing))}`
      default:
        return answer(question)
    }
  }

  function whyTerm(id: string, chosen: string | undefined): string {
    if (chosen !== undefined && chosen !== id) {
      const { name, text } = termIn(chosen)
      return t('quiz:why.term', { term: name, meaning: text })
    }
    const { text, asked } = termIn(id)
    return text.length > asked.length + 1 ? text : ''
  }

  function why(question: Question, chosen?: string): string {
    const { key: kind, values } = whyAnswer(question, shift, spell)
    const text = (name: string) => String(values[name] ?? '')
    const count = Number(values.count ?? 0)
    const root = parseNoteName(text('root'))
    const noteNamed = (name: string) => {
      const read = parseNoteName(text(name))
      return read ? nameNote(read) : text(name)
    }
    const rootName = noteNamed('root')
    const chord = {
      notes: text('notes'),
      formula: text('formula'),
      root: rootName,
      quality: nameQuality(idOf(CHORD_QUALITIES, text('quality'), 'maj')).toLowerCase(),
    }
    const key = () => {
      const read = parseKey(text('key'))
      return read ? keyName(read) : text('key')
    }
    switch (kind) {
      case 'chord':
        return t('quiz:why.chord', chord)
      case 'inversion':
        return t('quiz:why.inversion', {
          ...chord,
          bass: noteNamed('bass'),
          position: t(
            `music:inversionName.${INVERSION_NAMES[Number(values.position ?? 0)] ?? 'root'}`,
          ).toLowerCase(),
        })
      case 'interval':
        if (question.mode === 'interval-card')
          return t('quiz:why.intervalSpan', { count, number: text('number') })
        return t('quiz:why.interval', {
          count,
          low: noteNamed('low'),
          high: noteNamed('high'),
          number: text('number'),
          interval: t(`music:interval.${idOf(REFERENCE_INTERVALS, text('interval'), 'r')}.name`),
        })
      case 'scale':
        return t('quiz:why.scale', {
          scale: root ? scaleName(root, idOf(SCALE_KINDS, text('kind'), 'major')) : rootName,
          notes: text('notes'),
          steps: text('steps')
            .split(' ')
            .map((step) => t(`quiz:why.step.${idOf(STEPS, step, '2')}`))
            .join('–'),
        })
      case 'note': {
        const [place = 'line', n = ''] = text('place').split(/(?<=[a-z])(?=\d)|:/)
        return t('quiz:why.note', {
          note: text('note'),
          clef: t(`quiz:why.clef.${idOf(CLEFS, text('clef'), 'treble')}`),
          place: t(`quiz:why.place.${idOf(PLACES, place, 'line')}`, {
            count: Number(n),
            ordinal: true,
          }),
        })
      }
      case 'signature':
        return t(`quiz:why.${idOf(SIGNS, text('sign'), 'sharps')}`, {
          key: key(),
          count,
          notes: text('notes'),
        })
      case 'noSignature':
        return t('quiz:why.noSignature', { key: key() })
      case 'degrees':
        return t('quiz:why.degrees', { key: key(), notes: text('notes') })
      case 'role':
        return t('quiz:why.role', {
          key: key(),
          numeral: text('numeral'),
          degree: text('degree'),
          root: rootName,
          notes: text('notes'),
        })
      case 'progression':
        return t('quiz:why.progression', {
          key: key(),
          numerals: onOneLine(text('numerals')),
          chords: text('chords'),
        })
      case 'cadence':
        return t(`quiz:why.cadence.${idOf(CADENCES, text('cadence'), 'authentic')}`, {
          numerals: text('numerals'),
        })
      case 'term':
        return whyTerm(text('term'), chosen)
    }
  }

  return {
    prompt: (question: Question) => unbroken(prompt(question)),
    options,
    answer: (question: Question) => unbroken(answer(question)),
    correction: (question: Question) => unbroken(correction(question)),
    why: (question: Question, chosen?: string) => unbroken(why(question, chosen)),
    pitchName,
  }
}
