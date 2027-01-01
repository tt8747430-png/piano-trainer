import { chordSounds } from '@/shared/lib/schedule'
import { usePlay } from '@/shared/lib/services'
import { KeyDiagram } from '@piano/ui/music'
import { Link, useSearch } from '@tanstack/react-router'
import { Copy, FolderInput, Pencil, Piano, Plus, Tag, TextCursorInput, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  sections,
  selectVoicingCollections,
  selectVoicings,
  tagsOf,
  useVoicings,
  useVoicingsStoreApi,
  type SavedVoicing,
} from '@/entities/voicing-library'
import {
  deleteVoicings,
  duplicateVoicing,
  renameVoicing,
  saveNewVoicing,
  useVoicingWords,
} from '@/features/manage-voicings'
import { NothingFound } from '@/widgets/collection'
import { useLongPress, useSetSearch, withChosen } from '@/shared/lib'
import {
  ROW_ACTS,
  askName,
  Choice,
  Group,
  Row,
  say,
  sayUndo,
  SearchBox,
  useSelectMode,
  type MenuAction,
  ScreenHeader,
  StatusMessage,
  ActionMenu,
  Toolbar,
  Button,
} from '@piano/ui'
import {
  LAPTOP,
  SLIDE_ROW_HOOK,
  useMediaQuery,
  useRangeChoice,
  useSlideChoice,
} from '@piano/ui/lib'
import type { VoicingsView } from '../model/voicings-view'
import { SortIntoSheet } from './SortIntoSheet'
import { VoicingSheet } from './VoicingSheet'
import { midi, pitchClass, type Shape } from '@piano/music'

const SAMPLE: Shape = { keys: [55, 60, 64, 71].map((key) => midi(key)), root: pitchClass(0) }

type Open =
  | { readonly sheet: 'new' }
  | { readonly sheet: 'edit'; readonly voicing: SavedVoicing }
  | { readonly sheet: 'folder' | 'tag'; readonly voicings: readonly SavedVoicing[] }

const ALL = ''
const NONE: readonly SavedVoicing[] = []

export function VoicingsPage() {
  const { t } = useTranslation(['practice', 'common', 'songs'])
  const view = useSearch({ from: '/shell/practice/chords/voicings' })
  const setView = useSetSearch<VoicingsView>()
  const store = useVoicingsStoreApi()
  const laptop = useMediaQuery(LAPTOP)
  const voicings = useVoicings(selectVoicings)
  const collections = useVoicings(selectVoicingCollections)
  const words = useVoicingWords()
  const sound = usePlay()
  const [open, setOpen] = useState<Open | null>(null)
  const [round, setRound] = useState(0)
  const show = (next: Open) => {
    setRound((now) => now + 1)
    setOpen(next)
  }
  const tags = tagsOf(voicings)
  const tag = tags.includes(view.tag) ? view.tag : ALL
  const shown = sections({ voicings, collections }, view.q, tag === ALL ? null : tag)
  const none = voicings.length === 0
  const [selecting, setSelecting] = useState(false)
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set())
  const picked = voicings.filter((voicing) => chosen.has(voicing.id))
  const pickedIds = picked.map((voicing) => voicing.id)
  const selectOn = selecting && !none
  const startSelect = (first?: string) => {
    setSelecting(true)
    setChosen(new Set(first ? [first] : []))
  }
  const exitSelect = () => {
    setSelecting(false)
    setChosen(new Set())
  }
  useSelectMode(selectOn, exitSelect)
  const close = () => {
    setOpen(null)
    if (selectOn) exitSelect()
  }
  const deletePicked = () => {
    const [first] = picked
    if (!first) return
    sayUndo(
      picked.length === 1
        ? t('voicings.deleted', { name: first.name })
        : t('voicings.deletedMany', { count: picked.length }),
      deleteVoicings(store, pickedIds),
    )
    exitSelect()
  }
  const trySample = () => {
    const name = t('voicings.sampleName')
    saveNewVoicing(store, { ...SAMPLE, name })
    say(t('voicings.added', { name }))
  }
  const search = (
    <SearchBox
      value={view.q}
      onChange={(q) => setView({ q })}
      label={t('voicings.search')}
      screen={t('voicings.title')}
    />
  )
  const rename = (voicing: SavedVoicing) =>
    askName({
      title: t('common:item.rename'),
      label: t('voicings.capture.name'),
      action: t('common:item.rename'),
      maxLength: 60,
      start: voicing.name,
      save: (name) => {
        renameVoicing(store, voicing.id, name)
        return null
      },
    })
  const actionsOf = (voicing: SavedVoicing) => [
    {
      key: ROW_ACTS.play.key,
      label: t('common:library.listen'),
      icon: ROW_ACTS.play.icon,
      onSelect: () => sound(chordSounds(voicing.keys, { arpeggio: false })),
    },
    {
      key: 'edit',
      label: t('voicings.menu.edit'),
      icon: Pencil,
      onSelect: () => show({ sheet: 'edit', voicing }),
    },
    {
      key: 'rename',
      label: t('common:item.rename'),
      icon: TextCursorInput,
      onSelect: () => rename(voicing),
    },
    {
      key: 'duplicate',
      label: t('common:item.duplicate'),
      icon: Copy,
      onSelect: () => {
        duplicateVoicing(store, voicing.id, t('common:item.copyName', { name: voicing.name }))
        say(t('voicings.copied', { name: voicing.name }))
      },
    },
    {
      key: 'move',
      label: t('voicings.menu.move'),
      icon: FolderInput,
      onSelect: () => show({ sheet: 'folder', voicings: [voicing] }),
    },
    {
      key: 'tags',
      label: t('voicings.menu.tags'),
      icon: Tag,
      onSelect: () => show({ sheet: 'tag', voicings: [voicing] }),
    },
    {
      key: 'delete',
      label: t('common:item.delete'),
      icon: Trash2,
      destructive: true,
      onSelect: () =>
        sayUndo(t('voicings.deleted', { name: voicing.name }), deleteVoicings(store, [voicing.id])),
    },
  ]
  const inSight = shown.flatMap((section) => section.voicings.map((voicing) => voicing.id))
  const pick = useRangeChoice(inSight, {
    has: (id) => chosen.has(id),
    choose: (ids, on) => setChosen((was) => withChosen(was, ids, on)),
  })
  const list = useRef<HTMLDivElement>(null)
  useSlideChoice(list, { on: selectOn, ids: inSight, chosen, onChoose: setChosen })
  const allChosen = inSight.every((id) => chosen.has(id))
  const held = t('voicings.count', { count: inSight.length })
  const selectAll =
    selectOn && inSight.length > 0 ? (
      <Button
        tone="link"
        onClick={() =>
          setChosen(
            (was) =>
              new Set(
                allChosen ? [...was].filter((id) => !inSight.includes(id)) : [...was, ...inSight],
              ),
          )
        }
      >
        {t(allChosen ? 'common:picker.clearAll' : 'common:picker.selectAll')}
      </Button>
    ) : null
  const selectButton = selectOn ? (
    <Button tone="outline" onClick={exitSelect}>
      {t('songs:select.cancel')}
    </Button>
  ) : none ? null : (
    <Button tone="outline" onClick={() => startSelect()}>
      {t('songs:select.start')}
    </Button>
  )
  return (
    <div className="flex flex-col pb-44">
      <ScreenHeader
        title={
          !selectOn
            ? t('voicings.title')
            : picked.length > 0
              ? t('songs:select.count', { count: picked.length })
              : t('voicings.selectTitle')
        }
        titleStyle={selectOn ? 'bar' : 'large'}
        back={selectOn ? undefined : true}
        count={laptop && !none && !selectOn ? held : undefined}
        search={laptop && !none ? search : undefined}
        tools={
          none ? null : (
            <>
              {laptop ? selectAll : null}
              {selectButton}
              {selectOn ? null : (
                <ActionMenu
                  label={t('voicings.new')}
                  icon={Plus}
                  tone="primary"
                  actions={[
                    {
                      key: 'new',
                      label: t('voicings.new'),
                      icon: Piano,
                      onSelect: () => show({ sheet: 'new' }),
                    },
                  ]}
                />
              )}
            </>
          )
        }
      />
      <div className="mt-2 flex flex-col gap-4 lg:mx-auto lg:mt-6 lg:w-full lg:max-w-220">
        {none ? null : (
          <>
            {laptop ? null : search}
            {tags.length > 0 ? (
              <Choice<string>
                look="chips"
                label={t('voicings.tags')}
                value={tag}
                options={[
                  { value: ALL, label: t('voicings.all') },
                  ...tags.map((each) => ({ value: each, label: each })),
                ]}
                onChange={(next) => setView({ tag: next })}
              />
            ) : null}
            {laptop || inSight.length === 0 ? null : (
              <div className="flex min-h-11 items-center section-label tabular-nums">
                {selectAll ?? held}
              </div>
            )}
          </>
        )}
        {none ? (
          <StatusMessage
            icon={Piano}
            title={t('voicings.empty.title')}
            description={t('voicings.empty.line')}
            action={
              <>
                <Button onClick={() => show({ sheet: 'new' })} size="large">
                  {t('voicings.empty.create')}
                </Button>
                <Button tone="outline" onClick={trySample} size="large">
                  {t('voicings.empty.sample')}
                </Button>
              </>
            }
          />
        ) : shown.length === 0 ? (
          <NothingFound
            title={t('voicings.noMatch', { query: view.q.trim() })}
            description={t('voicings.noMatchLine')}
            query={view.q}
            onClear={() => setView({ q: '', tag: ALL })}
          />
        ) : (
          <div ref={list} className="flex flex-col gap-6">
            {shown.map((section) => (
              <Group
                key={section.collection?.id ?? ''}
                title={
                  section.collection?.name ??
                  (collections.length > 0 ? t('voicings.noFolder') : undefined)
                }
                list
              >
                {section.voicings.map((voicing) => (
                  <VoicingRow
                    key={voicing.id}
                    voicing={voicing}
                    detail={`${words.chord(voicing)} · ${words.notes(voicing)}`}
                    more={t('voicings.more', { name: voicing.name })}
                    actions={actionsOf(voicing)}
                    picking={selectOn}
                    picked={chosen.has(voicing.id)}
                    onPick={(range) => pick(voicing.id, range)}
                    onSelect={() => startSelect(voicing.id)}
                  />
                ))}
              </Group>
            ))}
          </div>
        )}
      </div>
      {none ? null : selectOn ? (
        <Toolbar at="selection" label={t('songs:select.actions')}>
          <Button
            icon={FolderInput}
            onClick={() => show({ sheet: 'folder', voicings: picked })}
            reason={picked.length === 0 ? t('common:notYet.select') : undefined}
          >
            {t('voicings.menu.move')}
          </Button>
          <Button
            icon={Tag}
            onClick={() => show({ sheet: 'tag', voicings: picked })}
            reason={picked.length === 0 ? t('common:notYet.select') : undefined}
          >
            {t('voicings.menu.tags')}
          </Button>
          <Button
            icon={Trash2}
            onClick={deletePicked}
            reason={picked.length === 0 ? t('common:notYet.select') : undefined}
            tone="destructive-ghost"
          >
            {t('common:item.delete')}
          </Button>
        </Toolbar>
      ) : null}
      <VoicingSheet
        key={round}
        open={open?.sheet === 'new' || open?.sheet === 'edit'}
        editing={open?.sheet === 'edit' ? open.voicing : undefined}
        onClose={close}
      />
      <SortIntoSheet
        by={open?.sheet === 'tag' ? 'tag' : 'folder'}
        voicings={open?.sheet === 'folder' || open?.sheet === 'tag' ? open.voicings : NONE}
        onClose={close}
      />
    </div>
  )
}

function VoicingRow({
  voicing,
  detail,
  more,
  actions,
  picking,
  picked,
  onPick,
  onSelect,
}: {
  voicing: SavedVoicing
  detail: string
  more: string
  actions: readonly MenuAction[]
  picking: boolean
  picked: boolean
  onPick: (range: boolean) => void
  onSelect: () => void
}) {
  const press = useLongPress({ onLongPress: onSelect })
  return (
    <li {...SLIDE_ROW_HOOK.on(voicing.id)}>
      {picking ? (
        <Row
          size="place"
          as="check"
          tick="first"
          checked={picked}
          onCheckedChange={(_, range) => onPick(range)}
          lead={<KeyDiagram keys={voicing.keys} marks="filled" />}
          title={voicing.name}
          detail={detail}
        />
      ) : (
        <Row
          as="link"
          size="place"
          opens={false}
          press={press}
          lead={<KeyDiagram keys={voicing.keys} marks="filled" />}
          title={voicing.name}
          detail={detail}
          render={
            <Link to="/practice/chords/voicings/$voicingId" params={{ voicingId: voicing.id }} />
          }
          controls={<ActionMenu label={more} actions={actions} />}
        />
      )}
    </li>
  )
}
