import { Plus, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useParagraphName } from '@/features/edit-score'
import {
  BLANK_STAVES,
  BOX_MM,
  editableFrames,
  FRAME_ALIGNS,
  frameAlign,
  FRAME_TEXT_MOST,
  FRAMES_MOST,
  knownParagraphs,
  paragraphLook,
  withAddedFrame,
  withFrame,
  withoutFrame,
  type AddedFrameKind,
  type PageFrame,
  type PageTemplate,
} from '@piano/music/notation'
import { ActionMenu, Button, Choice, Group, NumberInput, Picker, Row, Stepper } from '@piano/ui'
import { KeptField } from './KeptField'
import { useLayoutEdit } from './layout-edit'

const FACTS = [
  'flowTitle',
  'flowSubtitle',
  'composer',
  'lyricist',
  'arranger',
  'copyright',
  'page',
] as const

const ADDED_KINDS = ['text', 'staves'] as const satisfies readonly AddedFrameKind[]

function useFactWords() {
  const { t } = useTranslation('editor')
  const words = FACTS.map((fact) => ({
    fact,
    label: t(`layout.frames.facts.${fact}`),
    saved: `{@${fact}@}`,
  }))
  const written = (text: string) =>
    words.reduce((now, { label, saved }) => now.replaceAll(saved, `{${label}}`), text)
  const saved = (text: string) =>
    words.reduce((now, { label, saved: token }) => now.replaceAll(`{${label}}`, token), text)
  return { words, written, saved }
}

function FrameDistance({
  frame,
  side,
  onChange,
}: {
  frame: PageFrame
  side: 'top' | 'bottom'
  onChange: (frame: PageFrame) => void
}) {
  const { t } = useTranslation('editor')
  const label = t(`layout.frames.from.${side}`)
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="min-w-0">{label}</span>
      <NumberInput
        label={label}
        unit={t('layout.units.mm')}
        {...BOX_MM}
        step={0.5}
        value={Math.round((frame.box[side] ?? 0) * 2) / 2}
        onChange={(value) => onChange({ ...frame, box: { ...frame.box, [side]: value } })}
      />
    </div>
  )
}

function TextFrameFields({
  frame,
  onChange,
}: {
  frame: PageFrame
  onChange: (frame: PageFrame) => void
}) {
  const { t } = useTranslation('editor')
  const { draft, layout } = useLayoutEdit()
  const nameOf = useParagraphName()
  const { words, written, saved } = useFactWords()
  const text = frame.text ?? ''
  const styles = knownParagraphs([draft.styles, layout.styles])
  const side = frame.box.top === undefined ? 'bottom' : 'top'
  const { top = 0, bottom: away = top, ...across } = frame.box
  const align = frameAlign(frame, paragraphLook(frame.style, [draft.styles, layout.styles]))
  return (
    <>
      <KeptField
        label={t('layout.frames.words')}
        rows={3}
        value={written(text)}
        maxLength={FRAME_TEXT_MOST}
        onKeep={(typed) => onChange({ ...frame, text: saved(typed) })}
      />
      <ActionMenu
        button={
          <Button tone="quiet" icon={Plus}>
            {t('layout.frames.insert')}
          </Button>
        }
        label={t('layout.frames.insert')}
        actions={words.map(({ fact, label, saved: token }) => ({
          key: fact,
          label,
          onSelect: () => onChange({ ...frame, text: text === '' ? token : `${text} ${token}` }),
        }))}
      />
      <Picker
        label={t('words.paragraphStyle')}
        value={frame.style ?? 'paragraph.defaulttext'}
        options={styles.map((style) => ({ value: style.id, label: nameOf(style) }))}
        onChange={(style) => onChange({ ...frame, style })}
      />
      <Choice
        label={t('layout.frames.place')}
        value={side}
        options={(['top', 'bottom'] as const).map((each) => ({
          value: each,
          label: t(`layout.frames.places.${each}`),
        }))}
        onChange={(chosen) => onChange({ ...frame, box: { ...across, [chosen]: away } })}
      />
      <Choice
        label={t('layout.frames.align')}
        value={align === 'outside' ? null : align}
        options={FRAME_ALIGNS.map((each) => ({
          value: each,
          label: t(`layout.frames.aligns.${each}`),
        }))}
        onChange={(chosen) => onChange({ ...frame, align: chosen })}
      />
      <FrameDistance frame={frame} side={side} onChange={onChange} />
    </>
  )
}

function BlankStavesFields({
  frame,
  onChange,
}: {
  frame: PageFrame
  onChange: (frame: PageFrame) => void
}) {
  const { t } = useTranslation('editor')
  const { grand = false, count = BLANK_STAVES.min } = frame
  const most = grand ? BLANK_STAVES.max / 2 : BLANK_STAVES.max
  const label = t(grand ? 'layout.frames.grandStaves' : 'layout.frames.staves')
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0">{label}</span>
        <Stepper
          label={label}
          value={count}
          min={BLANK_STAVES.min}
          max={most}
          onChange={(chosen) => onChange({ ...frame, count: chosen })}
        />
      </div>
      <Group>
        <Row
          as="switch"
          title={t('layout.frames.piano')}
          checked={grand}
          onCheckedChange={(on) =>
            onChange({ ...frame, grand: on, count: on ? Math.ceil(count / 2) : count * 2 })
          }
        />
      </Group>
      <FrameDistance frame={frame} side="top" onChange={onChange} />
      <FrameDistance frame={frame} side="bottom" onChange={onChange} />
    </>
  )
}

export function TemplateFrames({
  template,
  onChange,
}: {
  template: PageTemplate
  onChange: (template: PageTemplate) => void
}) {
  const { t } = useTranslation('editor')
  const full = template.frames.length >= FRAMES_MOST
  const change = (frame: PageFrame) => onChange(withFrame(template, frame))
  return (
    <>
      {editableFrames(template).map((frame) => {
        const kind = frame.kind === 'staves' ? 'staves' : 'text'
        const name = t(`layout.frames.kinds.${kind}`)
        return (
          <div
            key={frame.id}
            role="group"
            aria-label={name}
            className="flex flex-col gap-3 border-t border-border pt-3"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-medium">{name}</span>
              <Button
                tone="ghost"
                icon={Trash2}
                label={t('layout.frames.remove', { name })}
                onClick={() => onChange(withoutFrame(template, frame.id))}
              />
            </div>
            {kind === 'staves' ? (
              <BlankStavesFields frame={frame} onChange={change} />
            ) : (
              <TextFrameFields frame={frame} onChange={change} />
            )}
          </div>
        )
      })}
      <div className="flex flex-col gap-2">
        {ADDED_KINDS.map((kind) => (
          <Button
            key={kind}
            tone="quiet"
            icon={Plus}
            reason={full ? t('layout.frames.most', { count: FRAMES_MOST }) : undefined}
            onClick={() => onChange(withAddedFrame(template, kind))}
          >
            {t(`layout.frames.add.${kind}`)}
          </Button>
        ))}
      </div>
    </>
  )
}
