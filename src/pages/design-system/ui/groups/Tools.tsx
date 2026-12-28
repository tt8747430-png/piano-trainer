import { Link2, Repeat } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { DragHandle, ResizeGrip, Toolbar, ToolButton, ToolKey, ToolSeparator } from '@piano/ui'
import { Toggle } from '@piano/ui/primitives/toggle'
import { Live, Show, Specimen } from '../Specimen'

export function Tools() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="Toolbar">
        <Live start={true}>
          {(looped, set) => (
            <Toolbar label={t('words.practice')} className="grid grid-cols-[3rem_3rem]">
              <ToolKey label={t('words.loop')} pressed={looped} onClick={() => set(!looped)}>
                <Repeat aria-hidden className="size-5" />
              </ToolKey>
              <ToolKey label={t('words.tie')} reason={t('words.tieReason')}>
                <Link2 aria-hidden className="size-5" />
              </ToolKey>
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
      <Specimen name="ToolKey">
        <Live start={false}>
          {(looped, set) => (
            <ToolKey
              className="w-12"
              label={t('words.loop')}
              pressed={looped}
              onClick={() => set(!looped)}
            >
              <Repeat aria-hidden className="size-5" />
            </ToolKey>
          )}
        </Live>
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
      </Specimen>
    </>
  )
}
