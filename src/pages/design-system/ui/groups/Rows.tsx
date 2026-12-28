import { Button } from '@piano/ui/primitives/button'
import { Link } from '@tanstack/react-router'
import { Bell, Music } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  Group,
  LoadingRows,
  Row,
  LessonPath,
  LessonRow,
  LessonPathStep,
  RowFace,
  StatusMessage,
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
        <Live start={{ countIn: true, loop: false }} wide>
          {(now, set) => (
            <Group surface="panel" label={t('words.practice')}>
              <Row
                as="switch"
                title={t('words.countIn')}
                checked={now.countIn}
                onCheckedChange={(countIn) => set({ ...now, countIn })}
              />
              <Row
                as="switch"
                title={t('words.loop')}
                checked={now.loop}
                onCheckedChange={(loop) => set({ ...now, loop })}
              />
            </Group>
          )}
        </Live>
        <Show wide>
          <Group surface="fill" title={t('words.practice')}>
            <Row title={t('words.tempo')} value="96" opens onClick={() => undefined} />
            <Row title={t('words.bars')} value="1–8" opens onClick={() => undefined} />
          </Group>
        </Show>
        <Show wide>
          <Group surface="bare" level="section" title={t('words.notes')} count={3}>
            <p>{t('words.countInHelp')}</p>
          </Group>
        </Show>
        <Live start={true} wide>
          {(open, set) => (
            <Group
              surface="bare"
              level="section"
              title={t('words.practice')}
              value={t('words.easy')}
              fold={{ open, toggle: () => set(!open) }}
            >
              <p>{t('words.countInHelp')}</p>
            </Group>
          )}
        </Live>
        <Show wide>
          <Group tone="danger" title={t('kinds.danger')}>
            <Row title={t('words.remove')} tone="danger" onClick={() => undefined} />
          </Group>
        </Show>
        <Show wide>
          <Group title={t('words.songs')} loading={t('words.songs')} />
        </Show>
        <Show wide>
          <Group surface="framed" title={t('words.settings')}>
            <Group>
              <Row title={t('words.tempo')} value="96" opens onClick={() => undefined} />
            </Group>
          </Group>
        </Show>
        <Show wide>
          <Group surface="band" label={t('words.settings')}>
            <Row title={t('words.tempo')} value="96" opens onClick={() => undefined} />
            <Row title={t('words.bars')} value="1–8" opens onClick={() => undefined} />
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
              <Row as="switch" title={t('words.countIn')} checked={on} onCheckedChange={set} />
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
        <Show wide>
          <Group>
            <Row icon={Bell} title={t('words.tempo')} value="96" opens onClick={() => undefined} />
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
        <Show wide title={t('shows.wide')}>
          <Group>
            <Row
              size="place"
              title={t('words.playlist')}
              detail={t('words.saves')}
              icon={Music}
              paint="sky"
              onClick={() => undefined}
            />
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
          <LessonPath across={3}>
            <LessonPathStep reached passed first last={false}>
              <LessonRow
                render={<a href="#LessonRow" />}
                title={t('words.lessonOne')}
                done
                share={1}
              />
            </LessonPathStep>
            <LessonPathStep reached passed={false} first={false} last={false}>
              <LessonRow
                render={<a href="#LessonRow" />}
                title={t('words.lessonTwo')}
                done={false}
                share={0.4}
                current
              />
            </LessonPathStep>
            <LessonPathStep reached={false} passed={false} first={false} last>
              <LessonRow
                render={<a href="#LessonRow" />}
                title={t('words.lessonThree')}
                done={false}
                share={0}
              />
            </LessonPathStep>
          </LessonPath>
        </Show>
      </Specimen>
      <Specimen name="LoadingRows">
        <Show wide>
          <LoadingRows label={t('words.song')} />
        </Show>
      </Specimen>
      <Specimen name="StatusMessage">
        <Show wide>
          <StatusMessage
            title={t('words.empty')}
            description={t('words.titleNote')}
            action={<Button size="lg">{t('words.add')}</Button>}
          />
        </Show>
        <Show wide>
          <StatusMessage
            kind="no-match"
            title={t('words.empty')}
            action={
              <Button size="lg" variant="outline">
                {t('words.showAgain')}
              </Button>
            }
          />
        </Show>
        <Show wide>
          <StatusMessage kind="loading" />
        </Show>
        <Live start={true} wide>
          {(offline, set) => (
            <StatusMessage kind={offline ? 'offline' : 'loading'} onRetry={() => set(false)} />
          )}
        </Live>
        <Show wide>
          <StatusMessage kind="failed" onRetry={() => undefined} />
        </Show>
        <Show wide>
          <StatusMessage kind="missing" title={t('words.song')} />
        </Show>
        <Show wide>
          <StatusMessage kind="locked" title={t('words.editorsOnly')} />
        </Show>
      </Specimen>
    </>
  )
}
