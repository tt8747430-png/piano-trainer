import { Link, useNavigate } from '@tanstack/react-router'
import { AudioWaveform, Music, Plus, X } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  DESCRIPTION_MAX,
  PUBLIC_LICENCES,
  PUBLIC_TYPES,
  TAG_MAX,
  TAGS_MAX,
  type PublicEntry,
  type PublicKind,
} from '@/shared/api/public-library'
import { cn, LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { copyText, pathTo } from '@/shared/lib'
import {
  ButtonLink,
  Choice,
  ConfirmDialog,
  Group,
  PAINT,
  ProgressBar,
  Row,
  say,
  Sheet,
  SheetContent,
  ItemSummary,
  ShareRightsCheckbox,
} from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { Textarea } from '@piano/ui/primitives/textarea'
import { itemPaint } from '../model/item-paint'
import {
  DESCRIPTION_MIN,
  descriptionOf,
  describes,
  findability,
  tagOf,
  type PublishFace,
  type usePublish,
} from '../model/use-publish'
import { PublishSaid } from './PublishSaid'

export interface PublishPreview extends Pick<PublicEntry, 'kind' | 'title' | 'meta'> {
  readonly id: string
  readonly mark?: ReactNode
  readonly line?: string
}

const SUGGESTED = [
  'Easy',
  'Classical',
  'Folk',
  'Pop',
  'Hymn',
  'Study',
  'Jazz',
  'Christmas',
] as const

const KIND_ICON = { song: Music, pattern: AudioWaveform } as const

function Tile({ id, kind, size }: { id: string; kind: PublicKind; size: 'head' | 'card' }) {
  const Icon = KIND_ICON[kind]
  const paint = PAINT[itemPaint(id)]
  return (
    <span
      aria-hidden
      className={cn(
        'flex shrink-0 items-center justify-center',
        size === 'head' ? 'size-16 rounded-control' : 'size-18 rounded-card',
        paint.fill,
        paint.ink,
      )}
    >
      <Icon className="size-7" />
    </span>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="section-label mx-4">{label}</span>
      {children}
    </div>
  )
}

export function PublicLibraryForm({
  item,
  publishing,
}: {
  item: PublishPreview
  publishing: ReturnType<typeof usePublish>
}) {
  const { t } = useTranslation(['songs', 'editor'])
  const live = publishing.state === 'published' || publishing.state === 'changed'
  return (
    <div className="flex flex-col gap-2 lg:gap-6">
      <PublishSaid said={publishing.said} />
      <div className="flex w-full flex-1 flex-col gap-4 lg:gap-6">
        <ItemSummary
          mark={item.mark ?? <Tile id={item.id} kind={item.kind} size="head" />}
          name={publishing.face.title || item.title}
          line={
            item.line ?? [publishing.face.composer, t('public.yours')].filter(Boolean).join(' · ')
          }
        />
        {!publishing.signedIn ? (
          <div className="flex flex-col items-start gap-3 card p-4">
            <p className="text-pretty text-muted-foreground">{t('public.publishSignIn')}</p>
            <ButtonLink render={<Link to="/account/sign-in" />}>{t('public.signIn')}</ButtonLink>
          </div>
        ) : live && publishing.publicId ? (
          <Published publishing={publishing} publicId={publishing.publicId} />
        ) : (
          <PublishForm key={JSON.stringify(publishing.face)} item={item} publishing={publishing} />
        )}
      </div>
    </div>
  )
}

function Published({
  publishing,
  publicId,
}: {
  publishing: ReturnType<typeof usePublish>
  publicId: string
}) {
  const { t } = useTranslation('songs')
  const navigate = useNavigate()
  const [unpublishing, setUnpublishing] = useState(false)
  const url = `${window.location.origin}${pathTo('/songs/public/$itemId', { itemId: publicId })}`
  return (
    <div className="flex w-full max-w-130 flex-col gap-4">
      <div className="flex items-center gap-3 card p-4">
        <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-tint-green-strong" />
        <span className="flex-1 font-semibold">{t('public.inLibrary')}</span>
        <span className="text-sm text-muted-foreground">
          {publishing.saves > 0
            ? t('public.saves', { count: publishing.saves })
            : t('public.savesNone')}
        </span>
      </div>
      <Group>
        <Row
          tone="link"
          title={t('public.copyLink')}
          onClick={() =>
            void copyText(url).then((copied) =>
              say(t(copied ? 'public.linkCopied' : 'public.linkNotCopied')),
            )
          }
        />
        <Row
          as="select"
          title={t('public.viewInLibrary')}
          onClick={() =>
            void navigate({ to: '/songs/public/$itemId', params: { itemId: publicId } })
          }
          trigger={{ 'aria-haspopup': undefined }}
        />
        {publishing.state === 'changed' ? (
          <Row
            tone="link"
            title={t('public.publishNew')}
            onClick={() => void publishing.publish(publishing.face)}
          />
        ) : null}
      </Group>
      <Group>
        <Row
          tone="danger"
          title={t('public.unpublishShort')}
          onClick={() => setUnpublishing(true)}
        />
      </Group>
      <ConfirmDialog
        open={unpublishing}
        onOpenChange={setUnpublishing}
        title={t('public.unpublishTitle')}
        body={t('public.unpublishBody')}
        action={t('public.unpublishShort')}
        onConfirm={() => void publishing.unpublish()}
      />
    </div>
  )
}

function PublishForm({
  item,
  publishing,
}: {
  item: PublishPreview
  publishing: ReturnType<typeof usePublish>
}) {
  const { t } = useTranslation('songs')
  const id = useId()
  const laptop = useMediaQuery(LAPTOP)
  const [face, setFace] = useState<PublishFace>(publishing.face)
  const [tag, setTag] = useState('')
  const [licences, setLicences] = useState(false)
  const [rights, setRights] = useState(false)
  const song = item.kind === 'song'
  const found = findability(face, item.kind)
  const length = descriptionOf(face.description).length
  const set = (next: Partial<PublishFace>) => setFace((was) => ({ ...was, ...next }))
  const addTag = (text: string) => {
    const each = tagOf(text)
    if (!each || face.tags.length >= TAGS_MAX) return
    if (!face.tags.some((had) => had.toLocaleLowerCase() === each.toLocaleLowerCase()))
      set({ tags: [...face.tags, each] })
    setTag('')
  }
  const suggested = SUGGESTED.filter(
    (each) => !face.tags.some((had) => had.toLocaleLowerCase() === each.toLocaleLowerCase()),
  )
  const publish = async () => {
    await publishing.publish(face)
    setRights(false)
  }
  const ready = describes(face.description) && rights && !publishing.busy
  const fields = (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 card p-4">
        <div className="flex items-baseline justify-between gap-3">
          <span className="font-semibold">{t('public.findable')}</span>
          <span className="text-sm text-muted-foreground tabular-nums">
            {t('public.findableCount', { filled: found.filled, of: found.of })}
          </span>
        </div>
        <ProgressBar
          done={found.filled}
          total={found.of}
          label={t('public.findable')}
          tone="primary"
          className="flex-none"
        />
      </div>
      <Field label={t('public.titleField')}>
        <input
          value={face.title}
          maxLength={120}
          onChange={(event) => set({ title: event.target.value })}
          aria-label={t('public.titleField')}
          className="h-12 rounded-control bg-card px-4 text-base ring-1 ring-border outline-none"
        />
      </Field>
      {song ? (
        <Field label={t('public.composer')}>
          <input
            value={face.composer}
            maxLength={TAG_MAX * 4}
            onChange={(event) => set({ composer: event.target.value })}
            aria-label={t('public.composer')}
            className="h-12 rounded-control bg-card px-4 text-base ring-1 ring-border outline-none"
          />
        </Field>
      ) : null}
      {song ? (
        <Field label={t('public.type')}>
          <Choice
            label={t('public.type')}
            value={face.type}
            options={PUBLIC_TYPES.map((value) => ({ value, label: t(`public.types.${value}`) }))}
            onChange={(type) => set({ type })}
          />
        </Field>
      ) : null}
      <Field label={t('public.tags')}>
        <div className="flex flex-wrap items-center gap-x-1.5 rounded-control bg-card px-2 ring-1 ring-border">
          {face.tags.map((each) => (
            <button
              key={each}
              type="button"
              onClick={() => set({ tags: face.tags.filter((had) => had !== each) })}
              aria-label={t('public.tagRemove', { tag: each })}
              className="flex h-11 items-center gap-2 rounded-control border-y-4 border-transparent bg-foreground bg-clip-padding px-3 text-sm font-semibold text-background"
            >
              {each}
              <X aria-hidden className="size-3.5 opacity-70" />
            </button>
          ))}
          <input
            value={tag}
            maxLength={TAG_MAX}
            placeholder={t('public.addTag')}
            aria-label={t('public.addTag')}
            enterKeyHint="done"
            onChange={(event) => setTag(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' && event.key !== ',') return
              event.preventDefault()
              addTag(tag)
            }}
            onBlur={() => addTag(tag)}
            className="h-11 min-w-30 flex-1 bg-transparent px-1 text-base outline-none"
          />
        </div>
        {suggested.length > 0 && face.tags.length < TAGS_MAX ? (
          <div className="-mt-1 flex flex-wrap gap-x-1.5">
            {suggested.map((each) => (
              <button
                key={each}
                type="button"
                onClick={() => addTag(each)}
                aria-label={t('public.tagAdd', { tag: each })}
                className="flex h-11 items-center gap-1.5 rounded-control border-y-4 border-transparent bg-muted bg-clip-padding px-3 text-sm font-semibold"
              >
                <Plus aria-hidden className="size-3.5" />
                {each}
              </button>
            ))}
          </div>
        ) : null}
      </Field>
      <div className="flex flex-col gap-2">
        <label htmlFor={id} className="section-label mx-4">
          {t('public.description')}
        </label>
        <Textarea
          id={id}
          value={face.description}
          maxLength={DESCRIPTION_MAX}
          rows={4}
          placeholder={t(song ? 'public.aboutSong' : 'public.aboutPattern')}
          aria-describedby={`${id}-count`}
          onChange={(event) => set({ description: event.target.value })}
          className="min-h-28 rounded-control bg-card px-3 py-3 text-base ring-1 ring-border md:text-base"
        />
        <p
          id={`${id}-count`}
          aria-live="polite"
          className="mx-1 flex justify-between gap-3 text-footnote text-muted-foreground tabular-nums"
        >
          <span>
            {length < DESCRIPTION_MIN
              ? t('public.descriptionLeft', { count: DESCRIPTION_MIN - length })
              : null}
          </span>
          <span>{t('public.descriptionCount', { count: length, max: DESCRIPTION_MAX })}</span>
        </p>
      </div>
      <Field label={t('public.licence')}>
        <Group>
          <Row
            as="select"
            title={t(`public.licences.${face.licence}`)}
            onClick={() => setLicences(true)}
          />
        </Group>
      </Field>
      <Sheet laptop="popover" open={licences} onOpenChange={setLicences}>
        <SheetContent title={t('public.licence')}>
          <Choice
            look="rows"
            label={t('public.licence')}
            value={face.licence}
            options={PUBLIC_LICENCES.map((value) => ({
              value,
              label: t(`public.licences.${value}`),
            }))}
            onChange={(licence) => {
              set({ licence })
              setLicences(false)
            }}
          />
        </SheetContent>
      </Sheet>
    </div>
  )
  const preview = (
    <div className="flex flex-col gap-4">
      <section aria-label={t('public.preview')} className="flex flex-col gap-2">
        <h2 className="section-label mx-4">{t('public.preview')}</h2>
        <div className="flex items-center gap-4 card p-3">
          <Tile id={item.id} kind={item.kind} size="card" />
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="font-bold text-balance break-words">
              {face.title.trim() || item.title}
            </span>
            <span className="text-footnote text-muted-foreground">
              {[face.composer.trim(), publishing.authorName].filter(Boolean).join(' · ')}
            </span>
            {descriptionOf(face.description) ? (
              <span className="line-clamp-2 text-footnote text-muted-foreground">
                {descriptionOf(face.description)}
              </span>
            ) : null}
            <span className="text-footnote font-semibold">
              {[song ? t(`public.types.${face.type}`) : '', ...face.tags]
                .filter(Boolean)
                .join(' · ')}
            </span>
          </span>
        </div>
      </section>
      <ShareRightsCheckbox
        checked={rights}
        onChange={setRights}
        terms={<Link to="/legal/terms" />}
      />
      <Button size="lg" className="w-full" disabled={!ready} onClick={() => void publish()}>
        {t('public.publishConfirm')}
      </Button>
    </div>
  )
  return laptop ? (
    <div className="grid grid-cols-2 items-start gap-10">
      {fields}
      <div className="sticky top-4">{preview}</div>
    </div>
  ) : (
    <div className="flex flex-col gap-6">
      {fields}
      {preview}
    </div>
  )
}
