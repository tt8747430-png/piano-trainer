import { loadStatusOf } from '@/features/edit-score'
import { useUp, useLocale } from '@piano/ui/lib'
import { useParams, useSearch } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { courseLesson } from '@/entities/course'
import { blankLesson, lessonById, type Lesson } from '@/entities/lesson'
import { useLessonDraft, exampleTarget } from '@/features/edit-score'
import { localText } from '@/shared/i18n'
import { editsContent, useAccount } from '@/shared/lib/account'
import { StatusMessage } from '@piano/ui'
import {
  exampleBlock,
  exampleMusic,
  notesBlocks,
  withNotesBlock,
  type NotesBlock,
} from '../model/example-music'
import { createRefusalSayer } from '../model/say-refusals'
import { EditorGate, EditorLoading } from './EditorGate'
import { ExampleBar } from './ExampleBar'
import { ScoreEditor } from './ScoreEditor'

export function ExampleEditorPage() {
  const { t } = useTranslation('editor')
  const { account, ready } = useAccount()
  const { lessonId } = useParams({ from: '/full-screen/lessons/$lessonId/example' })
  const { n, course } = useSearch({ from: '/full-screen/lessons/$lessonId/example' })
  if (!ready) return <EditorLoading />
  if (!editsContent(account))
    return (
      <EditorGate>
        <StatusMessage kind="locked" title={t('original.editorsOnly')} />
      </EditorGate>
    )
  const lesson =
    (course ? courseLesson(course, lessonId)?.lesson : lessonById(lessonId)) ??
    blankLesson(lessonId)
  return (
    <ExampleOf
      key={`${course ?? ''}/${lessonId}/${n}`}
      lesson={lesson}
      draftId={course ? `${course}/${lessonId}` : lessonId}
      at={n}
    />
  )
}

function ExampleOf({ lesson, draftId, at }: { lesson: Lesson; draftId: string; at: number }) {
  const { t } = useTranslation('editor')
  const up = useUp()
  const draft = useLessonDraft(lesson, draftId)
  const { load, flush } = draft
  const back = async () => {
    await flush()
    up()
  }
  if (load.state !== 'ready')
    return (
      <EditorGate>
        <StatusMessage kind={loadStatusOf(load)} onRetry={draft.reopen} />
      </EditorGate>
    )
  const block = notesBlocks(load.value)[at]
  if (!block)
    return (
      <EditorGate>
        <StatusMessage kind="missing" title={t('example.missing')} />
      </EditorGate>
    )
  return (
    <ExampleScore
      key={draft.opened}
      opened={load.value}
      block={block}
      at={at}
      save={draft.save}
      back={() => void back()}
    />
  )
}

function ExampleScore({
  opened,
  block,
  at,
  save,
  back,
}: {
  opened: Lesson
  block: NotesBlock
  at: number
  save: (lesson: Lesson) => void
  back: () => void
}) {
  const { t } = useTranslation('editor')
  const locale = useLocale()
  const [target] = useState(() => {
    let latest = opened
    const sayRefused = createRefusalSayer((refused) => t(`example.refused.${refused}`))
    return exampleTarget(
      localText(opened.title, locale),
      exampleMusic(block),
      (music) => {
        const current = notesBlocks(latest)[at] ?? block
        const kept = exampleBlock(music, current)
        sayRefused(kept)
        if (kept.block === null) return
        latest = withNotesBlock(latest, at, kept.block)
        save(latest)
      },
      back,
    )
  })
  return <ScoreEditor target={target} bar={(tools) => <ExampleBar tools={tools} />} />
}
