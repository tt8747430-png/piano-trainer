import { MusicSign } from '@piano/ui/music'
import { Check, Circle, Eraser } from 'lucide-react'
import { useRef, useState, type ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { sameAnnotation } from '@/features/manage-items'
import { ANNOTATION_TEXT_MAX, type AnnotationKind } from '@/entities/piece'
import { FINGERS } from '@piano/music'
import type { StaffId, ScoreAnnotation } from '@piano/music/notation'
import { Field, Picker, Toolbar, ToolSeparator, Button, BreathMarkIcon } from '@piano/ui'
import { useShortcuts } from '@piano/ui/lib'
import { Popover, PopoverContent, PopoverTrigger } from '@piano/ui/primitives/popover'

const DYNAMICS = ['pp', 'p', 'mp', 'mf', 'f', 'ff'] as const
type Choice = readonly [string | number, ScoreAnnotation]

const FACE: Readonly<Record<AnnotationKind, ReactElement>> = {
  text: <span>Aa</span>,
  fingering: <span>1–5</span>,
  dynamic: <i className="font-score">mf</i>,
  breath: <BreathMarkIcon aria-hidden className="size-6" />,
  pause: <MusicSign sign="fermataAbove" em={24} cell={24} />,
  circle: <Circle aria-hidden className="size-5" />,
}

export function AnnotateBar({
  at,
  onNote,
  staves,
  staff,
  onStaff,
  onMark,
  marks,
  onClear,
  onDone,
}: {
  at: number
  onNote: boolean
  staves: readonly { readonly value: StaffId; readonly label: string }[]
  staff: StaffId
  onStaff: (staff: StaffId) => void
  onMark: (mark: ScoreAnnotation) => void
  marks: readonly ScoreAnnotation[]
  onClear: () => void
  onDone: () => void
}) {
  const { t } = useTranslation('player')
  const [text, setText] = useState('')
  const [open, setOpen] = useState<AnnotationKind | null>(null)
  const textRef = useRef<HTMLElement>(null)
  useShortcuts(t('annotate.bar'), [
    { label: t('annotate.done'), combo: { key: 'Escape' }, run: onDone },
  ])
  const reason = onNote ? undefined : t('annotate.noNote')
  const isOn = (made: ScoreAnnotation) => marks.some((each) => sameAnnotation(each, made))
  const mark = (made: ScoreAnnotation) => {
    onMark(made)
    setOpen(null)
  }
  const chooser = (kind: 'text' | 'fingering' | 'dynamic') =>
    reason ? (
      <Button tone="ghost" label={t(`annotate.kind.${kind}`)} icon={FACE[kind]} reason={reason} />
    ) : (
      <Popover open={open === kind} onOpenChange={(next) => setOpen(next ? kind : null)}>
        <PopoverTrigger
          render={<Button tone="ghost" label={t(`annotate.kind.${kind}`)} icon={FACE[kind]} />}
        />
        <PopoverContent
          align="start"
          aria-label={t(`annotate.kind.${kind}`)}
          {...(kind === 'text' ? { initialFocus: textRef } : {})}
          className={kind === 'text' ? 'w-80 p-2' : 'w-max p-2'}
        >
          {kind === 'text' ? (
            <form
              className="flex gap-2"
              onSubmit={(event) => {
                event.preventDefault()
                const value = text.trim()
                if (value) mark({ at, staff, kind: 'text', value })
                setText('')
              }}
            >
              <Field
                ref={(field) => {
                  textRef.current = field
                }}
                label={t('annotate.kind.text')}
                labelHidden
                value={text}
                maxLength={ANNOTATION_TEXT_MAX}
                onChange={setText}
              />
              <Button type="submit" reason={text.trim() ? undefined : t('annotate.noText')}>
                {t('annotate.add')}
              </Button>
            </form>
          ) : (
            <div className="flex gap-1">
              {(kind === 'fingering'
                ? FINGERS.map((value): Choice => [value, { at, staff, kind, value }])
                : DYNAMICS.map((value): Choice => [value, { at, staff, kind: 'dynamic', value }])
              ).map(([value, made]) => (
                <Button
                  tone="outline"
                  key={value}
                  className="min-w-11"
                  pressed={isOn(made)}
                  onClick={() => mark(made)}
                >
                  {kind === 'dynamic' ? <i className="font-score text-lg">{value}</i> : value}
                </Button>
              ))}
            </div>
          )}
        </PopoverContent>
      </Popover>
    )
  return (
    <Toolbar
      label={t('annotate.bar')}
      className="shrink-0 flex-wrap justify-between gap-1 bg-card line-b px-2 py-1"
    >
      <div className="flex items-center gap-1">
        {chooser('text')}
        {chooser('fingering')}
        {chooser('dynamic')}
        {(['breath', 'pause', 'circle'] as const).map((kind) => (
          <Button
            tone="ghost"
            key={kind}
            pressed={isOn({ at, staff, kind })}
            onClick={() => mark({ at, staff, kind })}
            label={t(`annotate.kind.${kind}`)}
            icon={FACE[kind]}
            reason={reason}
          />
        ))}
        <ToolSeparator />
        <Button
          tone="ghost"
          onClick={onClear}
          reason={marks.length > 0 ? undefined : t('annotate.noMarks')}
          label={t('annotate.clear')}
          icon={Eraser}
        />
      </div>
      <div className="flex grow items-center justify-between gap-2 sm:grow-0">
        {staves.length > 1 ? (
          <Picker
            look="bare"
            label={t('annotate.staff')}
            value={staff}
            options={staves}
            onChange={onStaff}
          />
        ) : null}
        <Button tone="ghost" onClick={onDone} icon={Check} className="ms-auto">
          {t('annotate.done')}
        </Button>
      </div>
    </Toolbar>
  )
}
