import { KeyPicker, NotePicker } from '@piano/ui/music'
import { NodeViewWrapper, type ReactNodeViewProps } from '@tiptap/react'
import { Copy, FilePen, Paintbrush, Plus, SlidersHorizontal, Trash2, X } from 'lucide-react'
import {
  Component,
  Suspense,
  use,
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'
import {
  imageSource,
  type LessonBlock,
  type LessonExample,
  type LessonVariant,
  type VariantExample,
} from '@/entities/lesson'
import { useFixedT, useQualityName, useScaleKindName } from '@/shared/i18n'
import { cn, type LocalText } from '@piano/ui/lib'
import type { BlockStyle } from '@/shared/lib/style'
import { C_MAJOR, CHORD_QUALITIES, INTERVAL_GROUPS, SCALE_KINDS } from '@piano/music'
import { Picker, InfoTip, KeysIcon, OpensPageChevron, Choice, Toolbar, IconTile } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { Input } from '@piano/ui/primitives/input'
import { Textarea } from '@piano/ui/primitives/textarea'
import { LessonBlock as Shown } from './LessonBlock'
import { linkTile } from '../model/link-tile'
import { StyledBlock } from './LessonBlock'
import {
  blockExampleProblem,
  blockExamples,
  blockReads,
  withBlockExample,
} from '../model/block-examples'
import { canBeHeard } from '../model/listen-sounds'
import { carriedBlockOf, carriedStyleOf, inStyle } from '../model/carried'
import { blockName } from './block-names'
import { LinkFields, ListenField, PatternFields, VoicingsFields } from './ExampleFields'
import { DocLocale } from './doc-locale'
import { blockActions } from './menus'
import { OpenScore } from './open-score'
import { StyleBlock } from './style-block'
import { TableFields } from './TableFields'

class Drawn extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  override state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  override render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function ExampleLine({
  block,
  example,
  named,
  onChange,
}: {
  block: LessonBlock
  example: LessonExample
  named: boolean
  onChange: (block: LessonBlock) => void
}) {
  const { t } = useTranslation('learn')
  const id = useId()
  const [typed, setTyped] = useState(example.text)
  const problem = blockExampleProblem(block, example)
  const label = t(`edit.example.${example.kind}`)
  return (
    <div className="flex flex-col gap-1">
      {named ? (
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
      ) : null}
      <div className="flex items-center gap-1">
        <Input
          id={id}
          aria-label={named ? undefined : label}
          value={typed}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-invalid={problem !== null || undefined}
          aria-describedby={problem === null ? undefined : `${id}-problem`}
          className="font-mono"
          onChange={(event) => {
            setTyped(event.target.value)
            onChange(withBlockExample(block, example, event.target.value))
          }}
        />
        <InfoTip name={label}>{t(`edit.example.${example.kind}Info`)}</InfoTip>
      </div>
      {problem === null ? null : (
        <p id={`${id}-problem`} className="text-xs text-destructive">
          {problem === '' ? t('edit.example.empty') : t('edit.example.unread', { word: problem })}
        </p>
      )}
    </div>
  )
}

function WordsLine({
  label,
  value,
  placeholder,
  onChange,
  className,
}: {
  label: string
  value: LocalText
  placeholder: string
  onChange: (text: LocalText) => void
  className?: string
}) {
  const locale = use(DocLocale)
  return (
    <Textarea
      aria-label={label}
      lang={locale}
      rows={1}
      value={value[locale]}
      placeholder={placeholder}
      aria-invalid={value[locale].trim() === '' || undefined}
      className={cn('min-h-10 resize-none', className)}
      onKeyDown={(event) => {
        if (event.key === 'Enter') event.preventDefault()
      }}
      onChange={(event) => onChange({ ...value, [locale]: event.target.value.replace(/\n/g, ' ') })}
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
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t('edit.doc.removeVersion', { n: at + 1 })}
                  title={t('edit.doc.removeVersion', { n: at + 1 })}
                  disabled={block.variants.length <= 2}
                  onClick={() =>
                    onChange({ ...block, variants: block.variants.filter((_, i) => i !== at) })
                  }
                >
                  <X aria-hidden />
                </Button>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium">{t('edit.doc.versionName')}</span>
                <WordsLine
                  label={t('edit.doc.versionNamed', { n: at + 1 })}
                  value={version.label}
                  placeholder={number}
                  onChange={(label) => set(at, { ...version, label })}
                />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium">{t('edit.doc.versionCaption')}</span>
                <WordsLine
                  label={t('edit.doc.versionCaptioned', { n: at + 1 })}
                  value={version.caption}
                  placeholder={t('edit.doc.versionCaptionHint')}
                  onChange={(caption) => set(at, { ...version, caption })}
                />
              </div>
              {examples.map((example) => (
                <ExampleLine
                  key={example.key}
                  block={version.example}
                  example={example}
                  named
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
          variant="outline"
          className="self-start"
          onClick={() =>
            onChange({
              ...block,
              variants: [...block.variants, { ...last, label: { en: '', ru: '' } }],
            })
          }
        >
          <Plus data-icon="inline-start" aria-hidden />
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
          <KeyPicker value={block.key ?? C_MAJOR} onChange={(key) => onChange({ ...block, key })} />
        </>
      )
    case 'progression':
      return <KeyPicker value={block.key} onChange={(key) => onChange({ ...block, key })} />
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
          <NotePicker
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
          <NotePicker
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
    case 'variants':
      return <VersionsFields block={block} onChange={onChange} />
    default:
      return null
  }
}

function ImageFields({
  block,
  onChange,
}: {
  block: Extract<LessonBlock, { kind: 'image' }>
  onChange: (block: LessonBlock) => void
}) {
  const { t } = useTranslation('learn')
  const id = useId()
  const locale = use(DocLocale)
  const words = useFixedT(locale, 'learn')
  const wrong = block.src !== '' && imageSource(block.src) === null
  return (
    <>
      <div className="flex flex-col gap-1">
        <label htmlFor={id} className="text-sm font-medium">
          {t('edit.doc.imageSrc')}
        </label>
        <div className="flex items-center gap-1">
          <Input
            id={id}
            type="url"
            inputMode="url"
            value={block.src}
            placeholder={t('edit.doc.imageSrcExample')}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            aria-invalid={wrong || undefined}
            aria-describedby={wrong ? `${id}-problem` : undefined}
            onChange={(event) => onChange({ ...block, src: event.target.value.trim() })}
          />
          <InfoTip name={t('edit.doc.imageSrc')}>{t('edit.doc.imageSrcInfo')}</InfoTip>
        </div>
        {wrong ? (
          <p id={`${id}-problem`} className="text-xs text-destructive">
            {t('edit.doc.imageSrcWrong')}
          </p>
        ) : null}
      </div>
      <WordsLine
        label={t('edit.doc.imageAlt')}
        value={block.alt}
        placeholder={words('edit.doc.imageAlt')}
        onChange={(alt) => onChange({ ...block, alt })}
      />
    </>
  )
}

const HAS_FIELDS = new Set<LessonBlock['kind']>([
  'notes',
  'progression',
  'grid',
  'scale',
  'interval',
  'voicings',
  'pattern',
  'variants',
  'link',
  'image',
])

function notesBefore(doc: ReactNodeViewProps['editor']['state']['doc'], pos: number | undefined) {
  let count = 0
  doc.descendants((each, at) => {
    if (pos === undefined || at >= pos) return false
    if (carriedBlockOf(each.attrs['block'])?.kind === 'notes') count += 1
    return true
  })
  return count
}

const InStyle = ({ style, children }: { style: BlockStyle | null; children: ReactNode }) =>
  style ? <StyledBlock style={style}>{children}</StyledBlock> : children

function Tool({
  label,
  onClick,
  pressed,
  destructive,
  children,
}: {
  label: string
  onClick: () => void
  pressed?: boolean
  destructive?: boolean
  children: ReactNode
}) {
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      className={cn('size-11 md:size-9', destructive && 'text-destructive hover:text-destructive')}
      onClick={onClick}
    >
      {children}
    </Button>
  )
}

export function ExampleView(props: ReactNodeViewProps) {
  return (
    <Suspense fallback={<NodeViewWrapper />}>
      <ExampleBlock {...props} />
    </Suspense>
  )
}

function ExampleBlock({ node, updateAttributes, selected, editor, getPos }: ReactNodeViewProps) {
  const { t } = useTranslation('learn')
  const locale = use(DocLocale)
  const openScore = use(OpenScore)
  const styleBlock = use(StyleBlock)
  const [focused, setFocused] = useState(false)
  const block = carriedBlockOf(node.attrs['block'])
  const [opened, setOpened] = useState(
    () => block !== null && (!blockReads(block) || (block.kind === 'image' && block.src === '')),
  )
  const panelId = useId()
  const working = selected || focused
  const was = useRef(working)
  useEffect(() => {
    if (was.current && !working) setOpened(false)
    was.current = working
  }, [working])
  const words = useFixedT(locale, 'learn')
  if (!block) return <NodeViewWrapper />
  const open = opened && working
  const change = (next: LessonBlock) => updateAttributes({ block: next })
  const style = carriedStyleOf(node.attrs['style'])
  const shown = inStyle(block, style)
  const name = t(`edit.blocks.${blockName(block)}`)
  const examples = blockExamples(block)
  const editable = HAS_FIELDS.has(block.kind) || examples.length > 0
  const pos = getPos()
  const index = pos === undefined ? null : editor.state.doc.resolve(pos).index(0)
  const actions = index === null ? [] : blockActions(editor, index, t)
  return (
    <NodeViewWrapper
      data-example={block.kind}
      data-working={working ? '' : undefined}
      tabIndex={-1}
      onFocus={() => setFocused(true)}
      onBlur={(event: FocusEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      }}
      className={cn(
        'relative mt-12 mb-5 flex cursor-pointer flex-col gap-3 rounded-card outline-offset-6 transition-[outline-color] duration-quick ease-out md:mt-10',
        working ? 'outline-2 outline-ring' : 'outline-2 outline-transparent hover:outline-border',
      )}
    >
      {working ? (
        <Toolbar
          label={name}
          className="absolute right-3 bottom-[calc(100%+0.625rem)] z-10 flex items-center gap-0.5 rounded-control border border-border bg-popover p-0.5 elevation-menu"
        >
          {editable ? (
            <Button
              variant={open ? 'secondary' : 'ghost'}
              className="gap-1.5 px-3 md:h-10"
              aria-expanded={open}
              aria-controls={open ? panelId : undefined}
              onClick={() => setOpened(!open)}
            >
              <SlidersHorizontal data-icon="inline-start" aria-hidden />
              {t('edit.doc.editExample')}
            </Button>
          ) : null}
          {block.kind === 'notes' && openScore ? (
            <Tool
              label={t('edit.doc.editMusic')}
              onClick={() => openScore(notesBefore(editor.state.doc, getPos()))}
            >
              <FilePen aria-hidden />
            </Tool>
          ) : null}
          {styleBlock && index !== null ? (
            <Tool label={t('edit.doc.style')} onClick={() => styleBlock(index)}>
              <Paintbrush aria-hidden />
            </Tool>
          ) : null}
          {actions
            .filter((action) => action.key === 'duplicate' || action.key === 'remove')
            .map((action) => (
              <Tool
                key={action.key}
                label={action.label}
                destructive={action.destructive}
                onClick={action.onSelect}
              >
                {action.key === 'duplicate' ? <Copy aria-hidden /> : <Trash2 aria-hidden />}
              </Tool>
            ))}
        </Toolbar>
      ) : null}
      {block.kind === 'question' || block.kind === 'link' ? (
        <InStyle style={style}>
          {block.kind === 'question' ? (
            <div className="flex flex-col gap-2 text-base">
              <WordsLine
                label={t('edit.doc.ask')}
                value={block.ask}
                placeholder={words('edit.doc.ask')}
                className="h-auto min-h-11 rounded-control border-transparent bg-transparent px-0 font-sans text-lg font-bold shadow-none md:text-lg dark:bg-transparent"
                onChange={(ask) => change({ ...block, ask })}
              />
              <span
                aria-hidden
                className="inline-flex h-10 w-fit items-center gap-2 rounded-control border border-border px-4 text-sm font-medium"
              >
                <KeysIcon className="size-4" />
                {words('question.answer')}
              </span>
            </div>
          ) : (
            <div className="card px-2">
              <div className="flex min-h-16 items-center gap-3 py-2 pr-2 pl-1">
                <IconTile {...linkTile(block.target)} />
                <WordsLine
                  label={t('edit.doc.linkTitle')}
                  value={block.title}
                  placeholder={words('edit.doc.linkTitle')}
                  className="h-auto min-h-10 flex-1 rounded-control border-transparent bg-transparent px-1 text-lg font-semibold shadow-none md:text-lg dark:bg-transparent"
                  onChange={(title) => change({ ...block, title })}
                />
                <OpensPageChevron />
              </div>
            </div>
          )}
        </InStyle>
      ) : block.kind === 'table' && working ? (
        <TableFields block={block} onChange={change} />
      ) : blockReads(block) ? (
        <Drawn
          key={JSON.stringify(shown)}
          fallback={<p className="text-sm text-muted-foreground">{t('edit.doc.notShown')}</p>}
        >
          {shown.kind === 'question' ? null : shown.kind === 'image' &&
            imageSource(shown.src) === null ? (
            <p className="rounded-card bg-muted p-4 text-sm text-muted-foreground">
              {t('edit.doc.imageEmpty')}
            </p>
          ) : (
            <Shown block={shown} />
          )}
        </Drawn>
      ) : (
        <p className="rounded-card bg-muted p-4 text-sm text-muted-foreground">
          {t('edit.doc.notShown')}
        </p>
      )}
      {open ? (
        <div
          id={panelId}
          role="group"
          aria-label={t('edit.doc.fields', { name })}
          className="flex cursor-auto flex-col gap-4 rounded-control border border-border bg-popover p-4"
        >
          {examples.map((example) => (
            <ExampleLine
              key={example.key}
              block={block}
              example={example}
              named={examples.length > 1}
              onChange={change}
            />
          ))}
          <KindFields block={block} onChange={change} />
          {canBeHeard(block) ? <ListenField block={block} onChange={change} /> : null}
        </div>
      ) : null}
    </NodeViewWrapper>
  )
}
