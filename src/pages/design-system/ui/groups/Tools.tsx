import { Link2, Repeat } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { DragHandle, ResizeGrip, Toolbar, ToolButton, ToolSeparator } from '@piano/ui'
import { Toggle } from '@piano/ui/primitives/toggle'
import { Live, Show, Specimen } from '../Specimen'

export function Tools() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="Toolbar">
        <Live start={true}>
          {(looped, set) => (
            <Toolbar label={t('words.practice')} className="flex gap-1">
              <ToolButton label={t('words.loop')} pressed={looped} onClick={() => set(!looped)}>
                <Repeat aria-hidden className="size-5" />
              </ToolButton>
              <ToolButton label={t('words.tie')} disabled reason={t('words.tieReason')}>
                <Link2 aria-hidden className="size-5" />
              </ToolButton>
            </Toolbar>
          )}
        </Live>
      </Specimen>
      <Specimen name="ToolSeparator">
        <Show>
          <div className="flex items-center">
            <Repeat aria-hidden className="size-5" />
            <ToolSeparator />
            <Link2 aria-hidden className="size-5" />
          </div>
        </Show>
      </Specimen>
      <Specimen name="Toggle">
        <Live start={true}>
          {(on, set) => (
            <Toggle pressed={on} onPressedChange={set}>
              {t('words.loop')}
            </Toggle>
          )}
        </Live>
      </Specimen>
      <Specimen name="ResizeGrip">
        <Live start={240}>
          {(width, set) => (
            <div className="flex h-24 border border-hairline" style={{ width }}>
              <div className="flex-1" />
              <ResizeGrip
                orientation="vertical"
                label={t('words.width')}
                value={width}
                min={160}
                max={420}
                onChange={set}
              />
            </div>
          )}
        </Live>
      </Specimen>
      <Specimen name="DragHandle">
        <Show>
          <DragHandle label={t('words.move')} />
        </Show>
      </Specimen>
      <Specimen name="ToolButton">
        <Live start={false}>
          {(pressed, set) => (
            <ToolButton label={t('words.loop')} pressed={pressed} onClick={() => set(!pressed)}>
              <Repeat aria-hidden />
            </ToolButton>
          )}
        </Live>
        <Show title={t('shows.disabled')}>
          <ToolButton label={t('words.tie')} disabled reason={t('words.tieReason')}>
            <Link2 aria-hidden />
          </ToolButton>
        </Show>
        <Live start={true}>
          {(pressed, set) => (
            <ToolButton
              size="palette"
              wording="name"
              className="gap-2 px-3"
              label={t('words.loop')}
              pressed={pressed}
              onClick={() => set(!pressed)}
            >
              <Repeat aria-hidden />
            </ToolButton>
          )}
        </Live>
        <Show>
          <ToolButton
            size="palette"
            wording="reason"
            className="gap-2 px-3"
            label={t('words.tie')}
            disabled
            reason={t('words.tieReason')}
          >
            <Link2 aria-hidden />
          </ToolButton>
        </Show>
      </Specimen>
    </>
  )
}
