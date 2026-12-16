import { useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { barNumber } from '@/features/edit-score'
import { barAt, barsOf } from '@/entities/piece'
import { PanelPopover } from '@/shared/ui'
import { Input } from '@/shared/ui/primitives/input'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'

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
      <PanelPopover
        title={t('goToBar.title')}
        open={view.goingTo}
        onOpenChange={view.setGoingTo}
        anchor={anchor}
        initialFocus={field}
        className="w-65"
      >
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
      </PanelPopover>
    </>
  )
}
