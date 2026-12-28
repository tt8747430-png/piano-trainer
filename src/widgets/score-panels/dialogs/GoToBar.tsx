import { useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { barNumber, useEditorState, useScoreEditorContext } from '@/features/edit-score'
import { barAt, barsOf } from '@/entities/piece'
import { Sheet, SheetContent } from '@piano/ui'
import { Input } from '@piano/ui/primitives/input'

export function GoToBar() {
  const { t } = useTranslation('editor')
  const { view, actions } = useScoreEditorContext()
  const first = useEditorState((state) => barNumber(state.draft, 0))
  const last = useEditorState((state) => barNumber(state.draft, barsOf(state.draft).length - 1))
  const here = useEditorState((state) =>
    barNumber(state.draft, barAt(state.draft, state.caret).index),
  )
  const [anchor, setAnchor] = useState<HTMLDivElement | null>(null)
  const field = useRef<HTMLInputElement>(null)
  const go = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const typed = Number.parseInt(field.current?.value ?? '', 10)
    if (Number.isFinite(typed)) actions.goToBar(Math.min(Math.max(typed, first), last))
    view.setGoingTo(false)
  }
  return (
    <>
      <div ref={setAnchor} aria-hidden className="absolute top-0 left-1/2 size-0" />
      <Sheet
        laptop="popover"
        width="w-65"
        anchor={anchor}
        open={view.goingTo}
        onOpenChange={view.setGoingTo}
      >
        <SheetContent title={t('goToBar.title')} initialFocus={() => field.current ?? true}>
          <form onSubmit={go} className="flex items-center gap-3">
            <Input
              ref={field}
              defaultValue={String(here)}
              inputMode="numeric"
              enterKeyHint="go"
              aria-label={t('goToBar.bar')}
              onFocus={(event) => event.currentTarget.select()}
              className="h-12 w-24 rounded-control px-4 text-lg tabular-nums"
            />
            <span className="text-subhead text-muted-foreground tabular-nums">
              {t('goToBar.of', { count: last })}
            </span>
          </form>
        </SheetContent>
      </Sheet>
    </>
  )
}
