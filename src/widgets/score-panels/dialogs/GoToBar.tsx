import { useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  barNumber,
  useEditorState,
  useEditorActions,
  useScoreEditorContext,
} from '@/features/edit-score'
import { barAt, barsOf } from '@/entities/piece'
import { Sheet, Field } from '@piano/ui'

const nearest = (numbers: readonly number[], asked: number): number =>
  numbers.reduce((best, each) => (Math.abs(each - asked) < Math.abs(best - asked) ? each : best))

export function GoToBar() {
  const { t } = useTranslation('editor')
  const actions = useEditorActions()
  const { view } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const numbers = barsOf(draft).map((_, index) => barNumber(draft, index))
  const here = useEditorState((state) =>
    barNumber(state.draft, barAt(state.draft, state.caret).index),
  )
  const [anchor, setAnchor] = useState<HTMLDivElement | null>(null)
  const field = useRef<HTMLElement | null>(null)
  const [typed, setTyped] = useState<string | null>(null)
  const show = (open: boolean) => {
    setTyped(null)
    view.setGoingTo(open)
  }
  const go = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const bar = Number.parseInt(typed ?? String(here), 10)
    if (Number.isFinite(bar)) actions.goToBar(nearest(numbers, bar))
    show(false)
  }
  return (
    <>
      <div ref={setAnchor} aria-hidden className="absolute top-0 left-1/2 size-0" />
      <Sheet
        laptop="popover"
        width="w-65"
        anchor={anchor}
        open={view.goingTo}
        onOpenChange={show}
        title={t('goToBar.title')}
        initialFocus={() => field.current ?? true}
      >
        <form onSubmit={go} className="flex items-center gap-3">
          <Field
            ref={(node) => {
              field.current = node
            }}
            label={t('goToBar.bar')}
            labelHidden
            value={typed ?? String(here)}
            onChange={setTyped}
            inputMode="numeric"
            enterKeyHint="go"
            onFocus={(event) => event.currentTarget.select()}
            className="w-24 tabular-nums"
          />
          <span className="text-sm text-muted-foreground tabular-nums">
            {t('goToBar.of', { count: Math.max(...numbers) })}
          </span>
        </form>
      </Sheet>
    </>
  )
}
