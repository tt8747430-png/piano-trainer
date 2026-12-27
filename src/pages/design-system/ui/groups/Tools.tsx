import { Link2, Repeat } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { DragHandle, ResizeGrip, Toolbar, ToolKey } from '@piano/ui'
import { Toggle } from '@piano/ui/primitives/toggle'
import { Live, Show, Specimen } from '../Specimen'

export function Tools() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="Toolbar" about={t('about.Toolbar')}>
        <Live start={true}>
          {(looped, set) => (
            <Toolbar label={t('words.practice')} className="flex">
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
      <Specimen name="ToolKey" about={t('about.ToolKey')}>
        <Live start={false}>
          {(looped, set) => (
            <ToolKey label={t('words.loop')} pressed={looped} onClick={() => set(!looped)}>
              <Repeat aria-hidden className="size-5" />
            </ToolKey>
          )}
        </Live>
      </Specimen>
      <Specimen name="Toggle" about={t('about.Toggle')}>
        <Live start={true}>
          {(on, set) => (
            <Toggle pressed={on} onPressedChange={set}>
              {t('words.loop')}
            </Toggle>
          )}
        </Live>
      </Specimen>
      <Specimen name="ResizeGrip" about={t('about.ResizeGrip')}>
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
      <Specimen name="DragHandle" about={t('about.DragHandle')}>
        <Show>
          <DragHandle label={t('words.move')} />
        </Show>
      </Specimen>
    </>
  )
}
