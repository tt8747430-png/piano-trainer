import { Link, useSearch } from '@tanstack/react-router'
import { Folder, Piano, SearchX, Tag, Trash2 } from 'lucide-react'
import { useState } from 'react'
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
  saveNewVoicing,
  useVoicingWords,
} from '@/features/manage-voicings'
import { useLongPress, useSetSearch } from '@/shared/lib'
import {
  BackButton,
  CheckMark,
  Choice,
  Group,
  MiniKeys,
  MoreMenu,
  NewMenu,
  Row,
  Said,
  say,
  sayUndo,
  ScreenHeader,
  SearchField,
  SelectAct,
  SelectDock,
  useSelectMode,
  type MenuAction,
} from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { SAMPLE } from '../model/sample'
import type { VoicingsView } from '../model/voicings-view'
import { FolderSheet } from './FolderSheet'
import { RenameSheet } from './RenameSheet'
import { TagsSheet } from './TagsSheet'
import { VoicingSheet } from './VoicingSheet'

type Open =
  | { readonly sheet: 'new' }
  | { readonly sheet: 'edit' | 'rename'; readonly voicing: SavedVoicing }
  | { readonly sheet: 'move' | 'tags'; readonly voicings: readonly SavedVoicing[] }

const ALL = ''

export function VoicingsPage() {
  const { t } = useTranslation(['practice', 'common', 'songs'])
  const view = useSearch({ from: '/shell/practice/chords/voicings' })
  const setView = useSetSearch<VoicingsView>()
  const store = useVoicingsStoreApi()
  const voicings = useVoicings(selectVoicings)
  const collections = useVoicings(selectVoicingCollections)
  const words = useVoicingWords()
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
  const picked = shown.flatMap((section) =>
    section.voicings.filter((voicing) => chosen.has(voicing.id)),
  )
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
  const toggle = (id: string) =>
    setChosen((was) => {
      const next = new Set(was)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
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
    <SearchField value={view.q} onChange={(q) => setView({ q })} label={t('voicings.search')} />
  )
  const actionsOf = (voicing: SavedVoicing) => [
    {
      key: 'edit',
      label: t('voicings.menu.edit'),
      onSelect: () => show({ sheet: 'edit', voicing }),
    },
    {
      key: 'rename',
      label: t('voicings.menu.rename'),
      onSelect: () => show({ sheet: 'rename', voicing }),
    },
    {
      key: 'duplicate',
      label: t('voicings.menu.duplicate'),
      onSelect: () => {
        duplicateVoicing(store, voicing.id, t('voicings.copyName', { name: voicing.name }))
        say(t('voicings.copied', { name: voicing.name }))
      },
    },
    {
      key: 'move',
      label: t('voicings.menu.move'),
      onSelect: () => show({ sheet: 'move', voicings: [voicing] }),
    },
    {
      key: 'tags',
      label: t('voicings.menu.tags'),
      onSelect: () => show({ sheet: 'tags', voicings: [voicing] }),
    },
    {
      key: 'delete',
      label: t('voicings.menu.delete'),
      destructive: true,
      onSelect: () =>
        sayUndo(t('voicings.deleted', { name: voicing.name }), deleteVoicings(store, [voicing.id])),
    },
  ]
  const selectButton = selectOn ? (
    <Button variant="bar" onClick={exitSelect}>
      {t('songs:select.cancel')}
    </Button>
  ) : none ? null : (
    <Button variant="bar" onClick={() => startSelect()}>
      {t('songs:select.start')}
    </Button>
  )
  return (
    <div className="flex flex-col pb-44">
      <ScreenHeader
        title={selectOn ? t('songs:select.count', { count: picked.length }) : t('voicings.title')}
        large
        back={<BackButton />}
        tools={
          none ? null : (
            <>
              {selectButton}
              {selectOn ? null : (
                <NewMenu
                  label={t('voicings.new')}
                  actions={[
                    {
                      key: 'new',
                      label: t('voicings.new'),
                      onSelect: () => show({ sheet: 'new' }),
                    },
                  ]}
                />
              )}
            </>
          )
        }
      />
      <div className="mt-2 flex flex-col gap-4 lg:mt-6 lg:max-w-220">
        {none ? null : (
          <>
            {selectOn ? null : <div className="lg:max-w-105">{search}</div>}
            {tags.length > 0 ? (
              <Choice<string>
                look="chips"
                label={t('voicings.tags')}
                scroll
                value={tag}
                options={[
                  { value: ALL, label: t('voicings.all') },
                  ...tags.map((each) => ({ value: each, label: each })),
                ]}
                onChange={(next) => setView({ tag: next })}
              />
            ) : null}
          </>
        )}
        {none ? (
          <Said
            icon={Piano}
            title={t('voicings.empty.title')}
            description={t('voicings.empty.line')}
            pair
            action={
              <>
                <Button
                  className="h-12.5 rounded-pill border-0 px-5 font-bold"
                  onClick={() => show({ sheet: 'new' })}
                >
                  {t('voicings.empty.create')}
                </Button>
                <button
                  type="button"
                  className="inline-flex min-h-11 items-center px-2 font-semibold text-link"
                  onClick={trySample}
                >
                  {t('voicings.empty.sample')}
                </button>
              </>
            }
          />
        ) : shown.length === 0 ? (
          <Said
            quiet
            icon={SearchX}
            title={t('voicings.noMatch', { query: view.q.trim() })}
            description={t('voicings.noMatchLine')}
            action={
              <Button onClick={() => setView({ q: '', tag: ALL })}>
                {t('common:clearSearch')}
              </Button>
            }
          />
        ) : (
          <div className="flex flex-col gap-6">
            {shown.map((section) => (
              <Group
                key={section.collection?.id ?? ''}
                title={section.collection?.name ?? t('voicings.noFolder')}
                list
                size="place"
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
                    onPick={() => toggle(voicing.id)}
                    onSelect={() => startSelect(voicing.id)}
                  />
                ))}
              </Group>
            ))}
          </div>
        )}
      </div>
      {none ? null : selectOn ? (
        <SelectDock label={t('songs:select.actions')}>
          <SelectAct
            label={t('voicings.menu.move')}
            icon={Folder}
            onClick={() => show({ sheet: 'move', voicings: picked })}
            disabled={picked.length === 0}
          />
          <SelectAct
            label={t('voicings.menu.tags')}
            icon={Tag}
            onClick={() => show({ sheet: 'tags', voicings: picked })}
            disabled={picked.length === 0}
          />
          <SelectAct
            label={t('voicings.menu.delete')}
            icon={Trash2}
            onClick={deletePicked}
            disabled={picked.length === 0}
            destructive
          />
        </SelectDock>
      ) : null}
      <VoicingSheet
        key={round}
        open={open?.sheet === 'new' || open?.sheet === 'edit'}
        editing={open?.sheet === 'edit' ? open.voicing : undefined}
        onClose={close}
      />
      <RenameSheet voicing={open?.sheet === 'rename' ? open.voicing : undefined} onClose={close} />
      <FolderSheet voicings={open?.sheet === 'move' ? open.voicings : undefined} onClose={close} />
      <TagsSheet
        ids={open?.sheet === 'tags' ? open.voicings.map((each) => each.id) : undefined}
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
  onPick: () => void
  onSelect: () => void
}) {
  const press = useLongPress({ onLongPress: onSelect })
  return (
    <li>
      {picking ? (
        <Row
          size="place"
          trigger={{ role: 'checkbox', 'aria-checked': picked }}
          onClick={onPick}
          mark={<CheckMark checked={picked} />}
          lead={<MiniKeys keys={voicing.keys} />}
          title={voicing.name}
          detail={detail}
        />
      ) : (
        <Row
          as="link"
          size="place"
          opens={false}
          press={press}
          lead={<MiniKeys keys={voicing.keys} />}
          title={voicing.name}
          detail={detail}
          render={
            <Link to="/practice/chords/voicings/$voicingId" params={{ voicingId: voicing.id }} />
          }
          controls={<MoreMenu on="row" label={more} actions={actions} />}
        />
      )}
    </li>
  )
}
