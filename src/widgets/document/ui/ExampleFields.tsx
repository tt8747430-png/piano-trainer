import { useLocale } from '@piano/ui/lib'
import { KeyPicker, NotePicker } from '@piano/ui/music'
import { Plus, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { lessonById, lessonIds, type LessonBlock, type LessonLink } from '@/entities/lesson'
import { catalogPatterns, type PatternId } from '@/entities/pattern'
import { entryTitles, piecesPlaying } from '@/entities/piece'
import { localText, useScaleKindName } from '@/shared/i18n'
import { C_MAJOR, SCALE_KINDS } from '@piano/music'
import { Picker, InfoTip, Row } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { Input } from '@piano/ui/primitives/input'
import type { HeardBlock } from '../model/listen-sounds'

type Voicings = Extract<LessonBlock, { kind: 'voicings' }>
type PatternBlock = Extract<LessonBlock, { kind: 'pattern' }>
type LinkBlock = Extract<LessonBlock, { kind: 'link' }>

export function ListenField({
  block,
  onChange,
}: {
  block: HeardBlock
  onChange: (block: LessonBlock) => void
}) {
  const { t } = useTranslation('learn')
  const { listen: _listen, ...shown } = block
  return (
    <Row
      as="switch"
      title={t('listen.title')}
      checked={block.listen === true}
      onCheckedChange={(on) => onChange(on ? { ...block, listen: true } : shown)}
    />
  )
}

export function VoicingsFields({
  block,
  onChange,
}: {
  block: Voicings
  onChange: (block: LessonBlock) => void
}) {
  const { t } = useTranslation('learn')
  const set = (i: number, part: { symbol?: string; hands?: string }) =>
    onChange({
      ...block,
      voicings: block.voicings.map((voicing, j) => (j === i ? { ...voicing, ...part } : voicing)),
    })
  const { satb: _satb, ...unnamed } = block
  return (
    <>
      <KeyPicker value={block.key ?? C_MAJOR} onChange={(key) => onChange({ ...block, key })} />
      <Row
        as="switch"
        title={t('edit.doc.satb')}
        checked={block.satb === true}
        onCheckedChange={(on) => onChange(on ? { ...block, satb: true } : unnamed)}
      />
      <div className="flex items-center gap-1 text-sm font-medium">
        {t('edit.doc.hands')}
        <InfoTip name={t('edit.doc.hands')}>{t('edit.doc.handsInfo')}</InfoTip>
      </div>
      <ol className="flex flex-col gap-2">
        {block.voicings.map((voicing, i) => (
          <li key={i} className="flex items-center gap-2">
            <Input
              aria-label={t('edit.doc.voicingSymbol', { n: i + 1 })}
              value={voicing.symbol}
              spellCheck={false}
              autoCapitalize="off"
              className="w-24 shrink-0 font-display"
              onChange={(event) => set(i, { symbol: event.target.value })}
            />
            <Input
              aria-label={t('edit.doc.voicingHands', { n: i + 1 })}
              value={voicing.hands}
              spellCheck={false}
              autoCapitalize="off"
              className="min-w-0 flex-1 font-mono"
              onChange={(event) => set(i, { hands: event.target.value })}
            />
            <Button
              variant="ghost"
              size="icon"
              aria-label={t('edit.doc.removeVoicing', { n: i + 1 })}
              title={t('edit.doc.removeVoicing', { n: i + 1 })}
              disabled={block.voicings.length === 1}
              onClick={() =>
                onChange({ ...block, voicings: block.voicings.filter((_, j) => j !== i) })
              }
            >
              <X aria-hidden />
            </Button>
          </li>
        ))}
      </ol>
      <Button
        variant="outline"
        className="self-start"
        onClick={() =>
          onChange({
            ...block,
            voicings: [
              ...block.voicings,
              block.voicings.at(-1) ?? { symbol: 'C', hands: 'C3 | E4 G4' },
            ],
          })
        }
      >
        <Plus data-icon="inline-start" aria-hidden />
        {t('edit.doc.addVoicing')}
      </Button>
    </>
  )
}

export function PatternFields({
  block,
  onChange,
}: {
  block: PatternBlock
  onChange: (block: LessonBlock) => void
}) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const pieces = piecesPlaying(block.pattern)
  const patternName = (id: PatternId) => {
    const pattern = catalogPatterns.item(id)
    return pattern ? localText(pattern.name, locale) : id
  }
  return (
    <>
      <Picker
        label={t('edit.doc.pattern')}
        value={block.pattern}
        options={catalogPatterns.items().map(({ id }) => ({
          value: id,
          label: patternName(id),
        }))}
        onChange={(pattern) =>
          onChange({ ...block, pattern, piece: piecesPlaying(pattern)[0]?.id ?? block.piece })
        }
      />
      {pieces.length > 0 ? (
        <Picker
          label={t('edit.doc.piece')}
          value={block.piece}
          options={pieces.map((piece) => ({
            value: piece.id,
            label: entryTitles(piece, locale).primary,
          }))}
          onChange={(piece) => onChange({ ...block, piece })}
        />
      ) : null}
    </>
  )
}

const FRESH_KINDS = ['lesson', 'chords', 'scales', 'key', 'intervals', 'progressions'] as const
type Fresh = (typeof FRESH_KINDS)[number]
const FRESH: Readonly<Record<Fresh, LessonLink>> = {
  lesson: { opens: 'lesson', lesson: lessonIds()[0] ?? '' },
  chords: { opens: 'chords', chord: 'C' },
  scales: { opens: 'scales', root: C_MAJOR.tonic, scale: 'major' },
  key: { opens: 'key', key: C_MAJOR },
  intervals: { opens: 'intervals' },
  progressions: { opens: 'progressions', numerals: 'I IV V I', key: C_MAJOR },
}

export function LinkFields({
  block,
  onChange,
}: {
  block: LinkBlock
  onChange: (block: LessonBlock) => void
}) {
  const { t } = useTranslation(['learn', 'music'])
  const nameScale = useScaleKindName()
  const locale = useLocale()
  const target = block.target
  const go = (next: LessonLink) => onChange({ ...block, target: next })
  const fresh = (kind: string): kind is Fresh => FRESH_KINDS.some((each) => each === kind)
  const asWritten = !fresh(target.opens)
  return (
    <>
      <Picker
        label={t('learn:edit.doc.opens')}
        value={asWritten ? 'other' : target.opens}
        options={[...FRESH_KINDS, ...(asWritten ? (['other'] as const) : [])].map((kind) => ({
          value: kind,
          label: t(`learn:edit.doc.opensKind.${kind}`),
        }))}
        onChange={(kind) => (fresh(kind) ? go(FRESH[kind]) : undefined)}
      />
      {target.opens === 'lesson' ? (
        <Picker
          label={t('learn:edit.doc.lesson')}
          value={target.lesson}
          options={lessonIds().map((id) => ({
            value: id,
            label: localText(lessonById(id)?.title ?? { en: id, ru: id }, locale),
          }))}
          onChange={(lesson) => go({ ...target, lesson })}
        />
      ) : target.opens === 'chords' ? (
        <Input
          aria-label={t('learn:edit.doc.chord')}
          value={target.chord}
          spellCheck={false}
          autoCapitalize="off"
          className="font-display"
          onChange={(event) => go({ ...target, chord: event.target.value })}
        />
      ) : target.opens === 'scales' ? (
        <>
          <NotePicker
            label={t('learn:edit.doc.root')}
            value={target.root}
            onChange={(root) => go({ ...target, root })}
          />
          <Picker
            label={t('learn:edit.doc.scale')}
            value={target.scale}
            options={SCALE_KINDS.map((scale) => ({
              value: scale,
              label: nameScale(scale),
            }))}
            onChange={(scale) => go({ ...target, scale })}
          />
        </>
      ) : target.opens === 'key' ? (
        <KeyPicker value={target.key} onChange={(key) => go({ ...target, key })} />
      ) : target.opens === 'intervals' ? (
        <NotePicker
          label={t('learn:edit.doc.root')}
          value={target.root ?? C_MAJOR.tonic}
          onChange={(root) => go({ ...target, root })}
        />
      ) : target.opens === 'progressions' ? (
        <>
          <Input
            aria-label={t('learn:edit.doc.numerals')}
            value={target.numerals}
            spellCheck={false}
            autoCapitalize="off"
            className="font-display"
            onChange={(event) => go({ ...target, numerals: event.target.value })}
          />
          <KeyPicker value={target.key} onChange={(key) => go({ ...target, key })} />
        </>
      ) : null}
    </>
  )
}
