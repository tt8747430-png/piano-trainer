import { declaration, stateOf, written } from '../../model/code-of'
import { Link } from '@tanstack/react-router'
import { Bell, Check, Music, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Ground,
  Group,
  Row,
  LessonPath,
  Listbox,
  LessonRow,
  LessonPathStep,
  StatusMessage,
  Button,
  ActionMenu,
  Badge,
  Shelf,
  ShelfItem,
  ItemTable,
  PlayButton,
} from '@piano/ui'
import { ItemPicture } from '@piano/ui/music'
import { Live, Show, Specimen } from '../Specimen'

interface Song {
  readonly id: string
  readonly title: string
  readonly level: string
}
const LEVELS = [
  { id: 'playlist', level: 'easy' },
  { id: 'song', level: 'medium' },
  { id: 'movement', level: 'hard' },
] as const
const TABLE: { readonly direction: 'ascending' | 'descending' } = { direction: 'ascending' }
const TICKED: readonly string[] = ['song']
const TICKS = declaration(
  (print) => `const [ticked, setTicked] = useState<readonly string[]>(${print(TICKED)})`,
  useState,
)
const nothing = () => undefined
const songLink = written(() => <a href="#ItemTable" />, '() => <a href="#ItemTable" />')
const COVERS = [
  'sand',
  'sky',
  'grass',
  'yellow',
  'lilac',
  'sky',
  'sand',
  'grass',
  'yellow',
] as const
const cover = (paint: (typeof COVERS)[number], at: number) => (
  <ShelfItem key={at} className="w-33 lg:w-auto lg:min-w-33">
    <ItemPicture picture={{ kind: 'icon', icon: Music, paint }} size="wide" />
  </ShelfItem>
)

export function Rows() {
  const { t } = useTranslation(['design', 'common'])
  const songs = LEVELS.map(({ id, level }) => ({
    id,
    title: t(`words.${id}`),
    level: t(`words.${level}`),
  }))
  const titleOf = written(({ title }: Song) => title, '({ title }) => title')
  const levelOf = written(({ level }: Song) => level, '({ level }) => level')
  const songActions = [
    { key: 'edit', label: t('words.edit'), icon: Pencil, onSelect: nothing },
    {
      key: 'delete',
      label: t('words.delete'),
      icon: Trash2,
      destructive: true,
      onSelect: nothing,
    },
  ]
  const actionsLine = declaration((print) => `const actions = ${print(songActions)}`)
  return (
    <>
      <Specimen name="Group">
        <Show wide>
          <Group title={t('words.practice')} footnote={t('words.titleNote')}>
            <Row title={t('words.song')} icon={Music} paint="sand" onClick={nothing} />
            <Row title={t('words.playlist')} icon={Music} paint="sky" onClick={nothing} />
          </Group>
        </Show>
        <Show wide title={t('shows.withAction')}>
          <Group
            title={t('words.practice')}
            action={{ label: t('words.edit'), onClick: nothing }}
            more={{ label: t('words.show'), onClick: nothing }}
          >
            <Row title={t('words.song')} onClick={nothing} />
            <Row title={t('words.playlist')} onClick={nothing} />
          </Group>
        </Show>
        <Show wide title={t('shows.columns')}>
          <Group surface="columns" label={t('words.songs')}>
            <Row title={t('words.song')} icon={Music} paint="sand" onClick={nothing} />
            <Row title={t('words.playlist')} icon={Music} paint="sky" onClick={nothing} />
            <Row title={t('words.movement')} icon={Music} paint="grass" onClick={nothing} />
          </Group>
        </Show>
        <Live start={{ countIn: true, loop: false }} wide title={t('shows.switchPanel')}>
          {(now, set) => (
            <Ground is="panel">
              <Group label={t('words.practice')}>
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
            </Ground>
          )}
        </Live>
        <Show wide title={t('shows.sectionCount')}>
          <Group surface="bare" level="section" title={t('words.notes')} count={3}>
            <p>{t('words.countInHelp')}</p>
          </Group>
        </Show>
        <Live start={true} wide title={t('shows.folds')}>
          {(open, set) => (
            <Group
              surface="bare"
              level="section"
              title={t('words.practice')}
              value={t('words.easy')}
              fold={written(
                { open, toggle: () => set(!open) },
                '{ open, toggle: () => setOpen(!open) }',
                stateOf('open', open).line,
              )}
            >
              <p>{t('words.countInHelp')}</p>
            </Group>
          )}
        </Live>
        <Show wide title={t('shows.loading')}>
          <Group title={t('words.songs')} loading={t('words.songs')} />
        </Show>
        <Show wide title={t('shows.groupInGroup')}>
          <Group surface="bare" title={t('words.settings')}>
            <Group>
              <Row title={t('words.tempo')} value="96" opens onClick={nothing} />
            </Group>
          </Group>
        </Show>
        <Show wide title={t('shows.edgeToEdge')}>
          <Ground is="popover">
            <Group label={t('words.settings')}>
              <Row title={t('words.tempo')} value="96" opens onClick={nothing} />
              <Row title={t('words.bars')} value="1–8" opens onClick={nothing} />
            </Group>
          </Ground>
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
              onClick={nothing}
            />
          </Group>
        </Show>
        <Show wide title={t('shows.done')}>
          <Group>
            <Row
              title={t('words.song')}
              detail={t('words.completedToday')}
              done
              icon={Music}
              paint="grass"
              onClick={nothing}
            />
          </Group>
        </Show>
        <Live start={true} wide title={t('shows.withSwitch')}>
          {(on, set) => (
            <Group>
              <Row as="switch" title={t('words.countIn')} checked={on} onCheckedChange={set} />
            </Group>
          )}
        </Live>
        <Live start={true} wide title={t('shows.withTick')}>
          {(on, set) => (
            <Group>
              <Row as="check" title={t('words.song')} checked={on} onCheckedChange={set} />
            </Group>
          )}
        </Live>
        <Live start={true} wide title={t('shows.withTickFirst')}>
          {(on, set) => (
            <Group>
              <Row
                as="check"
                tick="first"
                title={t('words.song')}
                checked={on}
                onCheckedChange={set}
              />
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
        <Show wide title={t('shows.withValue')}>
          <Group>
            <Row icon={Bell} title={t('words.tempo')} value="96" opens onClick={nothing} />
          </Group>
        </Show>
        <Show wide title={t('kinds.menu')}>
          <Group>
            <Row as="select" title={t('words.level')} value={t('words.easy')} />
          </Group>
        </Show>
        <Show wide title={t('shows.withInfo')}>
          <Group>
            <Row
              as="select"
              title={t('words.countIn')}
              info={t('words.countInHelp')}
              value={t('words.easy')}
            />
          </Group>
        </Show>
        <Live start={true} wide title={t('shows.withNote')}>
          {(on, set) => (
            <Group>
              <Row
                as="switch"
                title={t('words.countIn')}
                note={t('words.countInHelp')}
                checked={on}
                onCheckedChange={set}
              />
            </Group>
          )}
        </Live>
        <Show wide title={t('kinds.control')}>
          <Group>
            <Row
              as="static"
              title={t('words.countIn')}
              control={<PlayButton label={t('words.listen')} playing={false} onPlay={nothing} />}
            />
          </Group>
        </Show>
        <Show wide title={t('kinds.danger')}>
          <Group>
            <Row title={t('words.remove')} tone="destructive" onClick={nothing} />
          </Group>
        </Show>
        <Show wide title={t('shows.plays')}>
          <Group>
            <Row
              size="place"
              plays
              title={t('words.song')}
              detail={t('words.composer')}
              onClick={nothing}
            />
            <Row
              size="place"
              plays
              playing
              title={t('words.song')}
              detail={t('words.composer')}
              onClick={nothing}
            />
          </Group>
        </Show>
        <Show wide title={t('shows.withControls')}>
          <Group>
            <Row
              title={t('words.song')}
              trailing={
                <Badge tone="green" icon={Check}>
                  {t('words.learned')}
                </Badge>
              }
              controls={<ActionMenu label={t('words.song')} actions={songActions} />}
              onClick={nothing}
            />
          </Group>
        </Show>
        <Show wide title={t('shows.disabled')}>
          <Group>
            <Row title={t('words.tie')} reason={t('words.tieReason')} onClick={nothing} />
          </Group>
        </Show>
        <Show wide title={t('shows.head')}>
          <Row
            as="static"
            size="head"
            title={t('words.song')}
            detail={t('words.composer')}
            icon={Music}
            paint="sand"
          />
        </Show>
        <Show wide title={t('shows.wide')}>
          <Group>
            <Row
              size="place"
              title={t('words.playlist')}
              detail={t('words.saves')}
              icon={Music}
              paint="sky"
              onClick={nothing}
            />
          </Group>
        </Show>
      </Specimen>
      <Specimen name="ItemTable">
        <Live start={TABLE} wide>
          {(now, set) => (
            <ItemTable
              label={t('words.songs')}
              columns={[
                {
                  id: 'title',
                  label: t('words.title'),
                  sort: 'title',
                  cell: titleOf,
                },
                { id: 'level', label: t('words.level'), cell: levelOf },
              ]}
              groups={[
                {
                  id: 'all',
                  rows: now.direction === 'ascending' ? songs : songs.toReversed(),
                },
              ]}
              nameOf={titleOf}
              rowLink={songLink}
              sorting={{
                by: 'title',
                direction: now.direction,
                onSort: (_, direction) => set({ direction }),
              }}
              pointedAction={written(
                ({ title }: Song) => (
                  <PlayButton label={title} playing={false} onPlay={nothing} />
                ),
                `({ title }) => (
  <PlayButton label={title} playing={false} onPlay={() => {}} />
)`,
                PlayButton,
              )}
              rowActions={written(
                ({ title }: Song) => (
                  <ActionMenu label={title} actions={songActions} />
                ),
                '({ title }) => <ActionMenu label={title} actions={actions} />',
                ActionMenu,
                actionsLine,
              )}
            />
          )}
        </Live>
        <Live start={TICKED} wide title={t('shows.selecting')}>
          {(ticked, set) => (
            <ItemTable
              label={t('words.songs')}
              columns={[
                { id: 'title', label: t('words.title'), cell: titleOf },
                { id: 'level', label: t('words.level'), cell: levelOf },
              ]}
              groups={[{ id: 'all', rows: songs }]}
              nameOf={titleOf}
              rowLink={songLink}
              selection={{
                has: written(
                  (id: string) => ticked.includes(id),
                  '(id) => ticked.includes(id)',
                  TICKS,
                ),
                choose: written(
                  (ids: readonly string[], on: boolean) =>
                    set(
                      on
                        ? [...new Set([...ticked, ...ids])]
                        : ticked.filter((id) => !ids.includes(id)),
                    ),
                  `(ids, on) =>
  setTicked(
    on
      ? [...new Set([...ticked, ...ids])]
      : ticked.filter((id) => !ids.includes(id)),
  )`,
                  TICKS,
                ),
              }}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="LessonRow">
        <Show wide>
          <LessonPath>
            <LessonPathStep passed>
              <LessonRow
                render={<a href="#LessonRow" />}
                title={t('words.lessonOne')}
                done
                share={1}
              />
            </LessonPathStep>
            <LessonPathStep passed={false}>
              <LessonRow
                render={<a href="#LessonRow" />}
                title={t('words.lessonTwo')}
                done={false}
                share={0.4}
                current
              />
            </LessonPathStep>
            <LessonPathStep passed={false}>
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
      <Specimen name="Listbox">
        <Live start="medium" wide>
          {(value, set) => (
            <Listbox
              label={t('words.level')}
              value={value}
              onChange={set}
              options={(['easy', 'medium', 'hard'] as const).map((level) => ({
                value: level,
                label: t(`words.${level}`),
              }))}
            />
          )}
        </Live>
        <Live start="right" wide title={t('shows.withReason')}>
          {(value, set) => (
            <Listbox
              label={t('words.hands')}
              value={value}
              onChange={set}
              options={[
                { value: 'right', label: t('hands.right') },
                { value: 'left', label: t('hands.left'), reason: t('words.oneStaff') },
              ]}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="Shelf">
        <Show wide>
          <Shelf>{COVERS.map(cover)}</Shelf>
        </Show>
        <Show wide title={t('shows.sixColumns')}>
          <Shelf laptop="six">{COVERS.slice(0, 6).map(cover)}</Shelf>
        </Show>
      </Specimen>
      <Specimen name="StatusMessage">
        <Show wide>
          <StatusMessage
            title={t('words.empty')}
            description={t('words.emptyNote')}
            action={<Button size="large">{t('words.add')}</Button>}
          />
        </Show>
        <Show wide title={t('shows.nothingFound')}>
          <StatusMessage
            kind="no-match"
            title={t('shows.nothingFound')}
            action={
              <Button size="large" tone="outline">
                {t('common:clearSearch')}
              </Button>
            }
          />
        </Show>
        <Show wide title={t('shows.loading')}>
          <StatusMessage kind="loading" />
        </Show>
        <Live start={true} wide title={t('shows.noConnection')}>
          {(offline, set) => (
            <StatusMessage kind={offline ? 'offline' : 'loading'} onRetry={() => set(false)} />
          )}
        </Live>
        <Show wide title={t('shows.failedToLoad')}>
          <StatusMessage kind="failed" onRetry={nothing} />
        </Show>
        <Show wide title={t('shows.notFound')}>
          <StatusMessage kind="missing" title={t('words.songMissing')} />
        </Show>
        <Show wide title={t('shows.noAccess')}>
          <StatusMessage kind="locked" title={t('words.editorsOnly')} />
        </Show>
        <Show wide title={t('shows.wholeScreen')}>
          <StatusMessage
            look="screen"
            kind="missing"
            action={<Button size="large">{t('words.songs')}</Button>}
          />
        </Show>
        <Show title={t('shows.oneLine')}>
          <StatusMessage look="line" title={t('words.titleError')} />
        </Show>
      </Specimen>
    </>
  )
}
