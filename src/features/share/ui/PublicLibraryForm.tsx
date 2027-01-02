import { Link } from '@tanstack/react-router'
import { AudioWaveform, Music, Plus, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { PATTERN_NAME_MAX } from '@/entities/pattern'
import { TITLE_MAX } from '@/entities/piece'
import {
  DESCRIPTION_MAX,
  PUBLIC_LICENCES,
  PUBLIC_TYPES,
  TAGS_MAX,
  type PublicEntryFace,
} from '@/shared/api/public-library'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { coverPaint, ItemPicture, type ItemPictureOf } from '@piano/ui/music'
import { hasTag, pathTo, TAG_MAX, tagOf } from '@/shared/lib'
import {
  Choice,
  Listbox,
  confirm,
  Group,
  ProgressBar,
  Row,
  Sheet,
  Badge,
  Checkbox,
  Button,
  Field,
  StatusDot,
  StatusMessage,
} from '@piano/ui'
import {
  DESCRIPTION_MIN,
  descriptionOf,
  describes,
  findability,
  type PublishFace,
  type usePublish,
} from '../model/use-publish'
import { useCopyLink } from '../model/use-share-link'
import { PublicEntryRow } from './PublicEntryRow'
import { PublishSaid } from './PublishSaid'

interface PublishPreview extends Pick<
  PublicEntryFace,
  'kind' | 'title' | 'meta' | 'opening' | 'openingHand'
> {
  readonly id: string
  readonly mark?: ReactNode
  readonly line?: string
}

const SUGGESTED_GENRES = ['classical', 'folk', 'pop', 'hymn', 'study', 'jazz', 'christmas'] as const

const KIND_ICON = { song: Music, pattern: AudioWaveform } as const

const pictureOf = ({ id, kind }: PublishPreview): ItemPictureOf => ({
  kind: 'icon',
  icon: KIND_ICON[kind],
  paint: coverPaint(id),
})

export function PublicLibraryForm({
  item,
  publishing,
}: {
  item: PublishPreview
  publishing: ReturnType<typeof usePublish>
}) {
  const { t } = useTranslation(['songs', 'editor'])
  const { state } = publishing
  return (
    <div className="flex flex-col gap-2 lg:gap-6">
      <PublishSaid said={publishing.said} />
      <div className="flex w-full flex-1 flex-col gap-4 lg:gap-6">
        <Row
          as="static"
          size="head"
          lead={item.mark ?? <ItemPicture picture={pictureOf(item)} size="card" />}
          title={publishing.face.title || item.title}
          detail={
            item.line ?? [publishing.face.composer, t('public.yours')].filter(Boolean).join(' · ')
          }
        />
        {!publishing.signedIn ? (
          <div className="flex flex-col items-start gap-3 card p-4">
            <p className="text-pretty text-muted-foreground">{t('public.publishSignIn')}</p>
            <Button size="large" render={<Link to="/account/sign-in" />}>
              {t('public.signIn')}
            </Button>
          </div>
        ) : publishing.publicId ? (
          <Published publishing={publishing} publicId={publishing.publicId} />
        ) : state === 'loading' || state === 'offline' || state === 'failed' ? (
          <StatusMessage kind={state} onRetry={publishing.readAgain} />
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
  const copyLink = useCopyLink()
  const askToUnpublish = async () => {
    const yes = await confirm({
      title: t('public.unpublishTitle'),
      body: t('public.unpublishBody'),
      action: t('public.unpublishShort'),
    })
    if (yes) void publishing.unpublish()
  }
  const url = `${window.location.origin}${pathTo('/songs/public/$itemId', { itemId: publicId })}`
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center gap-3 card p-4">
        <StatusDot state={publishing.hidden ? 'attention' : 'good'} />
        <span className="flex-1 font-semibold">
          {t(publishing.hidden ? 'public.hiddenByEditor' : 'public.inLibrary')}
        </span>
        <span className="text-sm text-muted-foreground">
          {publishing.saves > 0
            ? t('public.saves', { count: publishing.saves })
            : t('public.savesNone')}
        </span>
      </div>
      <Group>
        {publishing.hidden ? null : (
          <Row tone="link" title={t('public.copyLink')} onClick={() => void copyLink(url)} />
        )}
        <Row
          as="link"
          title={t('public.viewInLibrary')}
          render={<Link to="/songs/public/$itemId" params={{ itemId: publicId }} />}
        />
        {publishing.state === 'changed' && publishing.details !== 'failed' ? (
          <Row
            tone="link"
            title={t('public.publishNew')}
            disabled={publishing.busy || publishing.details === 'reading'}
            reason={publishing.details === 'offline' ? t('public.offline') : undefined}
            onClick={() => void publishing.publish(publishing.face)}
          />
        ) : null}
      </Group>
      {publishing.state === 'changed' && publishing.details === 'failed' ? (
        <StatusMessage kind="failed" onRetry={publishing.readAgain} />
      ) : null}
      <Group>
        <Row
          tone="destructive"
          title={t('public.unpublishShort')}
          disabled={publishing.busy}
          onClick={() => void askToUnpublish()}
        />
      </Group>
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
  const { t: tPiece } = useTranslation('piece')
  const laptop = useMediaQuery(LAPTOP)
  const [face, setFace] = useState<PublishFace>(publishing.face)
  const [tag, setTag] = useState('')
  const [licences, setLicences] = useState(false)
  const [rights, setRights] = useState(false)
  const song = item.kind === 'song'
  const found = findability(face, item.kind)
  const description = descriptionOf(face.description)
  const { length } = description
  const composer = face.composer.trim()
  const shown: PublicEntryFace = {
    ...item,
    title: face.title.trim() || item.title,
    authorName: publishing.authorName,
    authorAvatar: publishing.authorPicture,
    saves: publishing.saves,
    publishedAt: '',
    rating: null,
    meta: { ...item.meta, ...(song ? { composer, type: face.type } : {}) },
  }
  const set = (next: Partial<PublishFace>) => setFace((was) => ({ ...was, ...next }))
  const addTag = (text: string) => {
    const each = tagOf(text)
    if (!each) return
    if (!hasTag(face.tags, each)) set({ tags: [...face.tags, each] })
    setTag('')
  }
  const suggested = [
    t('public.tagEasy'),
    ...SUGGESTED_GENRES.map((genre) => tPiece(`details.genres.${genre}`)),
  ].filter((each) => !hasTag(face.tags, each))
  const publish = async () => {
    await publishing.publish(face)
    setRights(false)
  }
  const missing = !describes(face.description)
    ? t('public.needsDescription', { count: DESCRIPTION_MIN })
    : rights
      ? undefined
      : t('public.needsRights')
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
          tone="blue"
          className="flex-none"
        />
      </div>
      <Field
        label={t('public.titleField')}
        value={face.title}
        maxLength={song ? TITLE_MAX : PATTERN_NAME_MAX}
        onChange={(title) => set({ title })}
      />
      {song ? (
        <Field
          label={t('public.composer')}
          value={face.composer}
          maxLength={TAG_MAX * 4}
          onChange={(composer) => set({ composer })}
        />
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
        <div className="flex flex-wrap items-center gap-2">
          {face.tags.map((each) => (
            <Button
              key={each}
              tone="quiet"
              label={t('public.tagRemove', { tag: each })}
              onClick={() => set({ tags: face.tags.filter((had) => had !== each) })}
            >
              {each}
              <X aria-hidden />
            </Button>
          ))}
          {face.tags.length < TAGS_MAX ? (
            <Field
              label={t('public.addTag')}
              labelHidden
              value={tag}
              maxLength={TAG_MAX}
              placeholder={t('public.addTag')}
              enterKeyHint="done"
              onChange={setTag}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ',') return
                event.preventDefault()
                addTag(tag)
              }}
              onBlur={() => addTag(tag)}
              className="min-w-30 flex-1"
            />
          ) : null}
        </div>
        {suggested.length > 0 && face.tags.length < TAGS_MAX ? (
          <div className="flex flex-wrap gap-2">
            {suggested.map((each) => (
              <Button
                key={each}
                tone="outline"
                icon={Plus}
                label={t('public.tagAdd', { tag: each })}
                onClick={() => addTag(each)}
              >
                {each}
              </Button>
            ))}
          </div>
        ) : null}
      </Field>
      <Field
        label={t('public.description')}
        value={face.description}
        maxLength={DESCRIPTION_MAX}
        rows={4}
        placeholder={t(song ? 'public.aboutSong' : 'public.aboutPattern')}
        note={
          length < DESCRIPTION_MIN
            ? t('public.descriptionLeft', { count: DESCRIPTION_MIN - length })
            : t('public.descriptionCount', { count: length, max: DESCRIPTION_MAX })
        }
        onChange={(description) => set({ description })}
      />
      <Group>
        <Row
          as="select"
          title={t('public.licence')}
          value={t(`public.licences.${face.licence}`)}
          onClick={() => setLicences(true)}
        />
      </Group>
      <Sheet
        laptop="popover"
        open={licences}
        onOpenChange={setLicences}
        title={t('public.licence')}
      >
        <Listbox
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
      </Sheet>
    </div>
  )
  const preview = (
    <div className="flex flex-col gap-4">
      <Group title={t('public.preview')}>
        <PublicEntryRow entry={shown} />
        {description || face.tags.length > 0 ? (
          <div className="flex flex-col gap-2 px-(--line-inset) py-3">
            {description ? (
              <p className="line-clamp-2 text-sm text-muted-foreground">{description}</p>
            ) : null}
            {face.tags.length > 0 ? (
              <span className="flex flex-wrap gap-1">
                {face.tags.map((each) => (
                  <Badge key={each}>{each}</Badge>
                ))}
              </span>
            ) : null}
          </div>
        ) : null}
      </Group>
      <Checkbox
        checked={rights}
        onCheckedChange={setRights}
        label={
          <>
            {t(song ? 'public.rights' : 'public.rightsNoComposer')}{' '}
            <Link to="/legal/terms" className="inline-link">
              {t('public.terms')}
            </Link>
          </>
        }
      />
      <Button wide reason={missing} waiting={publishing.busy} onClick={() => void publish()}>
        {t('public.publishConfirm')}
      </Button>
    </div>
  )
  return laptop ? (
    <div className="grid grid-cols-2 items-start gap-12">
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
