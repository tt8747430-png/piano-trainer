import { MusicPicker } from '@piano/ui/music'
import { Plus, X } from 'lucide-react'
import { use, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  imageSource,
  type LessonBlock,
  type LessonExample,
  type LessonVariant,
  type VariantExample,
} from '@/entities/lesson'
import { useQualityName, useScaleKindName } from '@/shared/i18n'
import type { LocalText } from '@piano/ui/lib'
import { C_MAJOR, CHORD_QUALITIES, INTERVAL_GROUPS, SCALE_KINDS } from '@piano/music'
import { Button, Choice, Group, Picker, Row, Stepper, Field } from '@piano/ui'
import { answerAs, answerInOrder, answerKind, answerOrder } from '../model/answer-kind'
import { blockExampleProblem, blockExamples, withBlockExample } from '../model/block-examples'
import { canBeHeard } from '../model/listen-sounds'
import { withTableSize, TABLE_COLUMNS, TABLE_ROWS, tableColumns } from '../model/table-size'
import { LinkFields, ListenField, PatternFields, VoicingsFields } from './ExampleFields'
import { DocLocale } from './doc-locale'

function ExampleLine({
  block,
  example,
  onChange,
}: {
  block: LessonBlock
  example: LessonExample
  onChange: (block: LessonBlock) => void
}) {
  const { t } = useTranslation('learn')
  const [typed, setTyped] = useState(example.text)
  const problem = blockExampleProblem(block, example)
  return (
    <Field
      label={t(`edit.example.${example.kind}`)}
      info={t(`edit.example.${example.kind}Info`)}
      value={typed}
      holds="code"
      problem={
        problem === null
          ? undefined
          : problem === ''
            ? t('edit.example.empty')
            : t('edit.example.unread', { word: problem })
      }
      onChange={(text) => {
        setTyped(text)
        onChange(withBlockExample(block, example, text))
      }}
    />
  )
}

function WordsField({
  label,
  value,
  placeholder,
  onChange,
}: {
  label: string
  value: LocalText
  placeholder?: string
  onChange: (text: LocalText) => void
}) {
  const locale = use(DocLocale)
  return (
    <Field
      label={label}
      lang={locale}
      value={value[locale]}
      {...(placeholder === undefined ? {} : { placeholder })}
      onChange={(text) => onChange({ ...value, [locale]: text })}
    />
  )
}

const isVariantExample = (block: LessonBlock): block is VariantExample =>
  block.kind === 'chords' || block.kind === 'progression' || block.kind === 'voicings'

function VersionsFields({
  block,
  onChange,
}: {
  block: Extract<LessonBlock, { kind: 'variants' }>
  onChange: (block: LessonBlock) => void
}) {
  const { t } = useTranslation('learn')
  const set = (at: number, next: LessonVariant) =>
    onChange({ ...block, variants: block.variants.map((each, i) => (i === at ? next : each)) })
  const last = block.variants.at(-1)
  return (
    <>
      <div className="flex flex-col gap-4">
        {block.variants.map((version, at) => {
          const examples = blockExamples(version.example)
          const setExample = (example: LessonBlock) => {
            if (isVariantExample(example)) set(at, { ...version, example })
          }
          const number = t('edit.doc.version', { n: at + 1 })
          return (
            <div
              key={at}
              role="group"
              aria-label={number}
              className="flex flex-col gap-3 border-t border-border pt-3 first:border-t-0 first:pt-0"
            >
              <div className="flex min-h-11 items-center justify-between gap-2">
                <span className="text-sm font-semibold">{number}</span>
                {block.variants.length > 2 ? (
                  <Button
                    tone="ghost"
                    icon={X}
                    label={t('edit.doc.removeVersion', { n: at + 1 })}
                    onClick={() =>
                      onChange({ ...block, variants: block.variants.filter((_, i) => i !== at) })
                    }
                  />
                ) : null}
              </div>
              <WordsField
                label={t('edit.doc.versionName')}
                value={version.label}
                placeholder={number}
                onChange={(label) => set(at, { ...version, label })}
              />
              <WordsField
                label={t('edit.doc.versionCaption')}
                value={version.caption}
                placeholder={t('edit.doc.versionCaptionHint')}
                onChange={(caption) => set(at, { ...version, caption })}
              />
              {examples.map((example) => (
                <ExampleLine
                  key={example.key}
                  block={version.example}
                  example={example}
                  onChange={setExample}
                />
              ))}
              <KindFields block={version.example} onChange={setExample} />
            </div>
          )
        })}
      </div>
      {last ? (
        <Button
          tone="outline"
          icon={Plus}
          className="self-start"
          onClick={() =>
            onChange({
              ...block,
              variants: [...block.variants, { ...last, label: { en: '', ru: '' } }],
            })
          }
        >
          {t('edit.doc.addVersion')}
        </Button>
      ) : null}
    </>
  )
}

function KindFields({
  block,
  onChange,
}: {
  block: LessonBlock
  onChange: (block: LessonBlock) => void
}): ReactNode {
  const { t } = useTranslation(['learn', 'music'])
  const nameScale = useScaleKindName()
  const nameQuality = useQualityName()
  switch (block.kind) {
    case 'notes':
      return (
        <>
          <Choice
            label={t('learn:edit.doc.clef')}
            value={block.clef === 'bass' ? 'bass' : 'treble'}
            options={[
              { value: 'treble' as const, label: t('learn:edit.doc.treble') },
              { value: 'bass' as const, label: t('learn:edit.doc.bass') },
            ]}
            onChange={(clef) => onChange({ ...block, clef })}
          />
          <MusicPicker
            picks="key"
            value={block.key ?? C_MAJOR}
            onChange={(key) => onChange({ ...block, key })}
          />
        </>
      )
    case 'progression':
      return (
        <MusicPicker
          picks="key"
          value={block.key}
          onChange={(key) => onChange({ ...block, key })}
        />
      )
    case 'grid':
      return (
        <Picker
          label={t('learn:edit.doc.quality')}
          value={block.quality}
          options={CHORD_QUALITIES.map((quality) => ({
            value: quality,
            label: nameQuality(quality),
          }))}
          onChange={(quality) => onChange({ ...block, quality })}
        />
      )
    case 'scale':
      return (
        <>
          <MusicPicker
            picks="note"
            label={t('learn:edit.doc.root')}
            value={block.root}
            onChange={(root) => onChange({ ...block, root })}
          />
          <Picker
            label={t('learn:edit.doc.scale')}
            value={block.scale}
            options={SCALE_KINDS.map((scale) => ({
              value: scale,
              label: nameScale(scale),
            }))}
            onChange={(scale) => onChange({ ...block, scale })}
          />
        </>
      )
    case 'interval':
      return (
        <>
          <MusicPicker
            picks="note"
            label={t('learn:edit.doc.root')}
            value={block.root}
            onChange={(root) => onChange({ ...block, root })}
          />
          <Picker
            label={t('learn:edit.doc.interval')}
            value={block.interval}
            options={[...INTERVAL_GROUPS.simple, ...INTERVAL_GROUPS.compound].map((interval) => ({
              value: interval,
              label: t(`music:interval.${interval}.name`),
            }))}
            onChange={(interval) => onChange({ ...block, interval })}
          />
        </>
      )
    case 'voicings':
      return <VoicingsFields block={block} onChange={onChange} />
    case 'pattern':
      return <PatternFields block={block} onChange={onChange} />
    case 'link':
      return <LinkFields block={block} onChange={onChange} />
    case 'image':
      return <ImageFields block={block} onChange={onChange} />
    case 'table':
      return <TableSize block={block} onChange={onChange} />
    case 'question':
      return <AnswerOrderField block={block} onChange={onChange} />
    case 'variants':
      return <VersionsFields block={block} onChange={onChange} />
    default:
      return null
  }
}

function AnswerKindField({
  block,
  onChange,
}: {
  block: Extract<LessonBlock, { kind: 'question' }>
  onChange: (block: LessonBlock) => void
}) {
  const { t } = useTranslation('learn')
  return (
    <Choice
      label={t('edit.example.answerKind')}
      value={answerKind(block.answer)}
      options={[
        { value: 'chord' as const, label: t('edit.example.answerChord') },
        { value: 'notes' as const, label: t('edit.example.notes') },
      ]}
      onChange={(kind) => onChange({ ...block, answer: answerAs(block.answer, kind) })}
    />
  )
}

function AnswerOrderField({
  block,
  onChange,
}: {
  block: Extract<LessonBlock, { kind: 'question' }>
  onChange: (block: LessonBlock) => void
}) {
  const { t } = useTranslation('learn')
  const { answer } = block
  if ('chord' in answer) return null
  return (
    <Field label={t('edit.example.answerOrder')}>
      <Choice
        look="chips"
        label={t('edit.example.answerOrder')}
        value={answerOrder(answer)}
        options={[
          { value: 'any' as const, label: t('edit.example.orderAny') },
          { value: 'rising' as const, label: t('edit.example.orderRising') },
          { value: 'falling' as const, label: t('edit.example.orderFalling') },
        ]}
        onChange={(order) => onChange({ ...block, answer: answerInOrder(answer.notes, order) })}
      />
    </Field>
  )
}

function ImageFields({
  block,
  onChange,
}: {
  block: Extract<LessonBlock, { kind: 'image' }>
  onChange: (block: LessonBlock) => void
}) {
  const { t } = useTranslation('learn')
  const wrong = block.src !== '' && imageSource(block.src) === null
  return (
    <>
      <Field
        type="url"
        inputMode="url"
        label={t('edit.doc.imageSrc')}
        info={t('edit.doc.imageSrcInfo')}
        value={block.src}
        placeholder={t('edit.doc.imageSrcExample')}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        problem={wrong ? t('edit.doc.imageSrcWrong') : undefined}
        onChange={(src) => onChange({ ...block, src: src.trim() })}
      />
      <WordsField
        label={t('edit.doc.imageAlt')}
        value={block.alt}
        onChange={(alt) => onChange({ ...block, alt })}
      />
    </>
  )
}

function TableSize({
  block,
  onChange,
}: {
  block: Extract<LessonBlock, { kind: 'table' }>
  onChange: (block: LessonBlock) => void
}) {
  const { t } = useTranslation('learn')
  const rows = block.rows.length
  const columns = tableColumns(block)
  return (
    <Group>
      <Row
        as="static"
        title={t('edit.doc.table.rows')}
        control={
          <Stepper
            label={t('edit.doc.table.rows')}
            value={rows}
            {...TABLE_ROWS}
            onChange={(next) => onChange(withTableSize(block, next, columns))}
          />
        }
      />
      <Row
        as="static"
        title={t('edit.doc.table.columns')}
        control={
          <Stepper
            label={t('edit.doc.table.columns')}
            value={columns}
            {...TABLE_COLUMNS}
            onChange={(next) => onChange(withTableSize(block, rows, next))}
          />
        }
      />
    </Group>
  )
}

export function BlockFields({
  block,
  onChange,
}: {
  block: LessonBlock
  onChange: (block: LessonBlock) => void
}) {
  return (
    <>
      {block.kind === 'question' ? <AnswerKindField block={block} onChange={onChange} /> : null}
      {blockExamples(block).map((example) => (
        <ExampleLine
          key={`${example.kind} ${example.key}`}
          block={block}
          example={example}
          onChange={onChange}
        />
      ))}
      <KindFields block={block} onChange={onChange} />
      {canBeHeard(block) ? <ListenField block={block} onChange={onChange} /> : null}
    </>
  )
}
