import { Bell, Inbox, Music } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Group, LoadingRows, Row, Said, LessonLine, LessonRow, LessonStop } from '@piano/ui'
import { Live, Show, Specimen } from '../Specimen'

export function Rows() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="Group">
        <Show wide>
          <Group title={t('words.practice')} footnote={t('words.titleNote')}>
            <Row title={t('words.song')} icon={Music} paint="sand" onClick={() => undefined} />
            <Row title={t('words.playlist')} icon={Music} paint="sky" onClick={() => undefined} />
          </Group>
        </Show>
      </Specimen>
      <Specimen name="Row">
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
      <Specimen name="LessonRow">
        <Show wide>
          <LessonLine across={3}>
            <LessonStop reached passed first last={false}>
              <LessonRow
                render={<a href="#LessonRow" />}
                title={t('words.lessonOne')}
                done
                share={1}
              />
            </LessonStop>
            <LessonStop reached passed={false} first={false} last={false}>
              <LessonRow
                render={<a href="#LessonRow" />}
                title={t('words.lessonTwo')}
                done={false}
                share={0.4}
                current
              />
            </LessonStop>
            <LessonStop reached={false} passed={false} first={false} last>
              <LessonRow
                render={<a href="#LessonRow" />}
                title={t('words.lessonThree')}
                done={false}
                share={0}
              />
            </LessonStop>
          </LessonLine>
        </Show>
      </Specimen>
      <Specimen name="LoadingRows">
        <Show wide>
          <LoadingRows label={t('words.song')} />
        </Show>
      </Specimen>
      <Specimen name="Said">
        <Show wide>
          <Said icon={Inbox} title={t('words.empty')} description={t('words.titleNote')} />
        </Show>
      </Specimen>
    </>
  )
}
