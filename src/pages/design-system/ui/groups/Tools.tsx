import { Link2, Repeat } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  DragHandle,
  ResizeHandle,
  Ribbon,
  RibbonGroup,
  RibbonTool,
  Toolbar,
  ToolButton,
  ToolSeparator,
} from '@piano/ui'
import { Live, Show, Specimen } from '../Specimen'

export function Tools() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="Toolbar">
        <Live start={true}>
          {(looped, set) => (
            <Toolbar label={t('words.practice')} className="flex items-center gap-1">
              <ToolButton label={t('words.loop')} pressed={looped} onClick={() => set(!looped)}>
                <Repeat aria-hidden className="size-5" />
              </ToolButton>
              <ToolSeparator />
              <ToolButton label={t('words.tie')} disabled reason={t('words.tieReason')}>
                <Link2 aria-hidden className="size-5" />
              </ToolButton>
            </Toolbar>
          )}
        </Live>
      </Specimen>
      <Specimen name="Ribbon">
        <Live start="practice" wide>
          {(tab, set) => (
            <Ribbon
              label={t('words.practice')}
              value={tab}
              onChange={set}
              tabs={[
                {
                  key: 'practice',
                  label: t('words.practice'),
                  content: (
                    <RibbonGroup label={t('words.loop')}>
                      <RibbonTool tall icon={Repeat} label={t('words.loop')} pressed />
                      <RibbonTool icon={Link2} label={t('words.tie')} />
                      <RibbonTool icon={Link2} label={t('words.tie')} disabled />
                    </RibbonGroup>
                  ),
                },
                {
                  key: 'loop',
                  label: t('words.loop'),
                  content: (
                    <RibbonGroup label={t('words.loop')}>
                      <RibbonTool icon={Repeat} label={t('words.loop')} />
                    </RibbonGroup>
                  ),
                },
              ]}
            />
          )}
        </Live>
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
        <Live start={true} title={t('shows.withWords')}>
          {(pressed, set) => (
            <ToolButton
              size="words"
              label={t('words.loop')}
              pressed={pressed}
              onClick={() => set(!pressed)}
            >
              <Repeat aria-hidden />
              {t('words.loop')}
            </ToolButton>
          )}
        </Live>
        <Live start={true} title={t('shows.inPalette')}>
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
        <Show title={t('shows.withReason')}>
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
      <Specimen name="ResizeHandle">
        <Live start={240}>
          {(width, set) => (
            <div className="flex h-24 border border-border" style={{ width }}>
              <div className="flex-1" />
              <ResizeHandle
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
    </>
  )
}
