import { Bell, Inbox, Music } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Group, LoadingRows, Row, Said } from '@piano/ui'
import { Live, Show, Specimen } from '../Specimen'

export function Rows() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="Group" about={t('about.Group')}>
        <Show wide>
          <Group title={t('words.practice')} footnote={t('words.titleNote')}>
            <Row title={t('words.song')} icon={Music} paint="sand" onClick={() => undefined} />
            <Row title={t('words.playlist')} icon={Music} paint="sky" onClick={() => undefined} />
          </Group>
        </Show>
      </Specimen>
      <Specimen name="Row" about={t('about.Row')}>
        <Show wide>
          <Group>
            <Row
              title={t('words.song')}
              detail={t('words.composer')}
              icon={Music}
              paint="grass"
              onClick={() => undefined}
            />
          </Group>
        </Show>
        <Live start={true} wide>
          {(on, set) => (
            <Group>
              <Row
                as="switch"
                title={t('words.countIn')}
                icon={Bell}
                paint="lilac"
                checked={on}
                onCheckedChange={set}
              />
            </Group>
          )}
        </Live>
        <Live start={true} wide>
          {(on, set) => (
            <Group>
              <Row as="check" title={t('words.song')} checked={on} onCheckedChange={set} />
            </Group>
          )}
        </Live>
      </Specimen>
      <Specimen name="LoadingRows" about={t('about.LoadingRows')}>
        <Show wide>
          <LoadingRows label={t('words.song')} />
        </Show>
      </Specimen>
      <Specimen name="Said" about={t('about.Said')}>
        <Show wide>
          <Said icon={Inbox} title={t('words.empty')} description={t('words.titleNote')} />
        </Show>
      </Specimen>
    </>
  )
}
