import { BreathMarkIcon } from '@piano/ui/music'
import { Check, Circle, Eraser } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ANNOTATION_TEXT_MAX, type Annotation, type AnnotationKind } from '@/entities/piece'
import type { StaffId } from '@piano/music/notation'
import { Choice, Toolbar } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { Input } from '@piano/ui/primitives/input'
import { Popover, PopoverContent, PopoverTrigger } from '@piano/ui/primitives/popover'
import { SmuflGlyph } from '@piano/ui/smufl'

const DYNAMICS = ['pp', 'p', 'mp', 'mf', 'f', 'ff'] as const
const FINGERS = [1, 2, 3, 4, 5] as const
type Choice = readonly [string | number, Annotation]

const FACE: Readonly<Record<AnnotationKind, ReactNode>> = {
  text: 'Aa',
  fingering: '1–5',
  dynamic: 'mf',
  breath: <BreathMarkIcon aria-hidden className="size-6" />,
  pause: <SmuflGlyph names={['fermataAbove']} em={24} cell={24} />,
  circle: <Circle aria-hidden className="size-5" />,
}

export function AnnotateBar({
  at,
  staves,
  staff,
  onStaff,
  onMark,
  onClear,
  onDone,
}: {
  at: number
  staves: readonly StaffId[]
  staff: StaffId
  onStaff: (staff: StaffId) => void
  onMark: (mark: Annotation) => void
  onClear: (at: number, staff: StaffId) => void
  onDone: () => void
}) {
  const { t } = useTranslation('player')
  const [text, setText] = useState('')
  const [open, setOpen] = useState<AnnotationKind | null>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLInputElement>(null)
  const mark = (made: Annotation) => {
    onMark(made)
    setOpen(null)
  }
  const chooser = (kind: 'text' | 'fingering' | 'dynamic') => (
    <Popover open={open === kind} onOpenChange={(next) => setOpen(next ? kind : null)}>
      <PopoverTrigger
        render={
          <Button
            variant="tool"
            aria-label={t(`annotate.kind.${kind}`)}
            title={t(`annotate.kind.${kind}`)}
          />
        }
      >
        {kind === 'dynamic' ? <i className="font-display">{FACE.dynamic}</i> : FACE[kind]}
      </PopoverTrigger>
      <PopoverContent
        anchor={barRef}
        sideOffset={8}
        aria-label={t(`annotate.kind.${kind}`)}
        {...(kind === 'text' ? { initialFocus: textRef } : {})}
        className={kind === 'text' ? 'w-64 p-2' : 'w-max p-2'}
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
            <Input
              ref={textRef}
              aria-label={t('annotate.kind.text')}
              value={text}
              maxLength={ANNOTATION_TEXT_MAX}
              onChange={(event) => setText(event.target.value)}
            />
            <Button type="submit">{t('annotate.add')}</Button>
          </form>
        ) : (
          <div className="flex gap-1">
            {(kind === 'fingering'
              ? FINGERS.map((value): Choice => [value, { at, staff, kind, value }])
              : DYNAMICS.map((value): Choice => [value, { at, staff, kind: 'dynamic', value }])
            ).map(([value, made]) => (
              <Button
                key={value}
                variant="outline"
                className="min-w-11 rounded-control"
                onClick={() => mark(made)}
              >
                {value}
              </Button>
            ))}
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
  return (
    <div ref={barRef} className="z-20 mx-auto w-fit max-w-[calc(100%-1rem)] shrink-0 py-2">
      <Toolbar
        label={t('annotate.bar')}
        className="card flex flex-wrap items-center justify-center gap-1 p-1 elevation-float"
      >
        {staves.length > 1 ? (
          <div className="w-max">
            <Choice
              label={t('annotate.staff')}
              value={staff}
              options={staves.map((value, place) => ({
                value,
                label: t(place === 0 ? 'annotate.upper' : 'annotate.lower'),
              }))}
              onChange={onStaff}
            />
          </div>
        ) : null}
        {chooser('text')}
        {chooser('fingering')}
        {chooser('dynamic')}
        {(['breath', 'pause', 'circle'] as const).map((kind) => (
          <Button
            key={kind}
            variant="tool"
            size="icon"
            aria-label={t(`annotate.kind.${kind}`)}
            title={t(`annotate.kind.${kind}`)}
            onClick={() => mark({ at, staff, kind })}
          >
            {FACE[kind]}
          </Button>
        ))}
        <span aria-hidden className="mx-1 h-6 w-px shrink-0 bg-border" />
        <Button
          variant="tool"
          size="icon"
          aria-label={t('annotate.clear')}
          title={t('annotate.clear')}
          onClick={() => onClear(at, staff)}
        >
          <Eraser aria-hidden />
        </Button>
        <Button variant="tool" onClick={onDone}>
          <Check data-icon="inline-start" />
          {t('annotate.done')}
        </Button>
      </Toolbar>
    </div>
  )
}
