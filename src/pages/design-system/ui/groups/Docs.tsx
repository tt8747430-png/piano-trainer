import {
  CodeBlock,
  ControlRow,
  ExampleFrame,
  OptionPicker,
  SearchTrigger,
  SideNav,
} from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { Switch } from '@piano/ui/primitives/switch'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { written } from '../../model/code-of'
import { Live, Show, Specimen } from '../Specimen'

const CODE = '<Button variant="outline">Listen</Button>'
const nothing = () => undefined

const link = written(
  (id: string, { className, children }: { className: string; children: ReactNode }) => (
    <a href={`#${id}`} className={className} aria-current={id === 'songs' ? 'page' : undefined}>
      {children}
    </a>
  ),
  `(id, props) => (\n  <a href={'#' + id} aria-current={id === 'songs' ? 'page' : undefined} {...props} />\n)`,
)

export function Docs() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="CodeBlock">
        <Show wide>
          <CodeBlock code={CODE} />
        </Show>
      </Specimen>
      <Specimen name="ExampleFrame">
        <Show wide>
          <ExampleFrame title={t('words.listen')} code={CODE}>
            <Button variant="outline">{t('words.listen')}</Button>
          </ExampleFrame>
        </Show>
      </Specimen>
      <Specimen name="ControlRow">
        <Show wide>
          <ControlRow label={t('words.countIn')}>
            {written(
              (id: string) => (
                <Switch id={id} defaultChecked />
              ),
              '(id) => <Switch id={id} defaultChecked />',
              Switch,
            )}
          </ControlRow>
        </Show>
      </Specimen>
      <Specimen name="OptionPicker">
        <Live start="easy">
          {(value, set) => (
            <OptionPicker
              label={t('words.level')}
              value={value}
              options={[
                { value: 'easy', label: t('words.easy') },
                { value: 'hard', label: t('words.hard') },
              ]}
              onChange={set}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="SideNav">
        <Show>
          <div className="w-64">
            <SideNav
              label={t('words.practice')}
              current="songs"
              parts={[
                {
                  title: t('words.practice'),
                  items: [
                    { id: 'songs', label: t('words.songs') },
                    { id: 'metronome', label: t('words.metronome') },
                  ],
                },
              ]}
              link={link}
            />
          </div>
        </Show>
      </Specimen>
      <Specimen name="SearchTrigger">
        <Show>
          <SearchTrigger label={t('words.search')} keys="⌘K" onClick={nothing} />
        </Show>
      </Specimen>
    </>
  )
}
