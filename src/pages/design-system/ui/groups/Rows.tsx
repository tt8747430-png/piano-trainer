import { Button } from '@piano/ui/primitives/button'
import { Link } from '@tanstack/react-router'
import { Bell, Inbox, Music } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  Group,
  LoadingRows,
  Row,
  Said,
  LessonLine,
  LessonRow,
  LessonStop,
  RowFace,
} from '@piano/ui'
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
        <Show wide title={t('kinds.opens')}>
          <Group>
            <Row
              as="link"
              render={<Link to="/songs" />}
              title={t('words.song')}
              detail={t('words.composer')}
              numeral={3}
              paint="sky"
            />
          </Group>
        </Show>
        <Show wide title={t('kinds.menu')}>
          <Group>
            <Row as="select" title={t('words.level')} value={t('words.easy')} />
          </Group>
        </Show>
        <Show wide title={t('kinds.control')}>
          <Group>
            <Row
              as="static"
              title={t('words.countIn')}
              control={<Button variant="outline">{t('words.listen')}</Button>}
            />
          </Group>
        </Show>
        <Show wide title={t('kinds.danger')}>
          <Group>
            <Row title={t('words.remove')} tone="danger" onClick={() => undefined} />
          </Group>
        </Show>
      </Specimen>
      <Specimen name="RowFace">
        <Show wide>
          <RowFace
            title={t('words.song')}
            detail={t('words.composer')}
            icon={Music}
            paint="grass"
            value={t('words.easy')}
          />
        </Show>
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
