import { Link, useSearch } from '@tanstack/react-router'
import { Piano, Plus, SearchX } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  sections,
  selectVoicings,
  tagsOf,
  useVoicings,
  useVoicingsStoreApi,
  type SavedVoicing,
} from '@/entities/voicing-library'
import {
  deleteVoicing,
  duplicateVoicing,
  saveNewVoicing,
  useVoicingWords,
} from '@/features/manage-voicings'
import { useSetSearch } from '@/shared/lib'
import {
  BackButton,
  ChoiceChips,
  Fab,
  FloatingActions,
  Group,
  MiniKeys,
  MoreMenu,
  Row,
  Said,
  say,
  sayUndo,
  ScreenHeader,
  SearchField,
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
  | { readonly sheet: 'edit' | 'rename' | 'move' | 'tags'; readonly voicing: SavedVoicing }

const ALL = ''

export function VoicingsPage() {
  const { t } = useTranslation(['practice', 'common'])
  const view = useSearch({ from: '/shell/practice/chords/voicings' })
  const setView = useSetSearch<VoicingsView>()
  const store = useVoicingsStoreApi()
  const voicings = useVoicings(selectVoicings)
  const words = useVoicingWords()
  const [open, setOpen] = useState<Open | null>(null)
  const [round, setRound] = useState(0)
  const show = (next: Open) => {
    setRound((now) => now + 1)
    setOpen(next)
  }
  const tags = tagsOf(voicings)
  const tag = tags.includes(view.tag) ? view.tag : ALL
  const shown = sections(voicings, view.q, tag === ALL ? null : tag)
  const none = voicings.length === 0
  const close = () => setOpen(null)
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
      onSelect: () => show({ sheet: 'move', voicing }),
    },
    {
      key: 'tags',
      label: t('voicings.menu.tags'),
      onSelect: () => show({ sheet: 'tags', voicing }),
    },
    {
      key: 'delete',
      label: t('voicings.menu.delete'),
      destructive: true,
      onSelect: () =>
        sayUndo(t('voicings.deleted', { name: voicing.name }), deleteVoicing(store, voicing.id)),
    },
  ]
  return (
    <div className="flex flex-col pb-44">
      <ScreenHeader
        title={t('voicings.title')}
        large
        back={<BackButton />}
        tools={none ? null : <div className="hidden w-105 lg:block">{search}</div>}
      />
      <div className="mt-2 flex flex-col gap-4 lg:mt-6 lg:max-w-220">
        {none ? null : (
          <>
            <div className="lg:hidden">{search}</div>
            {tags.length > 0 ? (
              <ChoiceChips<string>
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
                key={section.folder ?? ''}
                title={section.folder ?? t('voicings.noFolder')}
                list
                size="place"
              >
                {section.voicings.map((voicing) => (
                  <li key={voicing.id}>
                    <Row
                      as="link"
                      size="place"
                      opens={false}
                      lead={<MiniKeys keys={voicing.keys} />}
                      title={voicing.name}
                      detail={`${words.chord(voicing)} · ${words.notes(voicing)}`}
                      render={
                        <Link
                          to="/practice/chords/voicings/$voicingId"
                          params={{ voicingId: voicing.id }}
                        />
                      }
                      controls={
                        <MoreMenu
                          on="row"
                          label={t('voicings.more', { name: voicing.name })}
                          actions={actionsOf(voicing)}
                        />
                      }
                    />
                  </li>
                ))}
              </Group>
            ))}
          </div>
        )}
      </div>
      {none ? null : (
        <FloatingActions>
          <Fab label={t('voicings.new')} icon={Plus} onClick={() => show({ sheet: 'new' })} />
        </FloatingActions>
      )}
      <VoicingSheet
        key={round}
        open={open?.sheet === 'new' || open?.sheet === 'edit'}
        editing={open?.sheet === 'edit' ? open.voicing : undefined}
        onClose={close}
      />
      <RenameSheet voicing={open?.sheet === 'rename' ? open.voicing : undefined} onClose={close} />
      <FolderSheet voicing={open?.sheet === 'move' ? open.voicing : undefined} onClose={close} />
      <TagsSheet voicing={open?.sheet === 'tags' ? open.voicing : undefined} onClose={close} />
    </div>
  )
}
