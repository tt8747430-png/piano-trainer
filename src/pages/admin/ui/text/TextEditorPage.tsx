import { useBlocker, useParams } from '@tanstack/react-router'
import { FileUp, Save, Upload } from 'lucide-react'
import { useCallback, useDeferredValue, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  compiledText,
  TEXT_UNREADABLE,
  useTextEditor,
  type Outcome,
  type TextEditor,
} from '@/features/edit-text'
import {
  isTextKind,
  SOURCE_CHANGED,
  SOURCE_TABLES_MISSING,
  type TextKind,
} from '@/shared/api/content-sources'
import { DRAFT_CHANGED, LISTED_UNPUBLISHED } from '@/shared/api/content-editing'
import { localText } from '@/shared/i18n'
import { downloadFile, FILE_FORMATS, fileTitle } from '@/shared/lib'
import {
  LAPTOP,
  loadedPart,
  useFileChooser,
  useMediaQuery,
  useLocale,
  type Locale,
} from '@piano/ui/lib'
import {
  catalogCounts,
  problemOfRefusal,
  sourceProblems,
  type SourceProblem,
} from '@/shared/lib/content-source'
import {
  Choice,
  confirm,
  say,
  ScreenHeader,
  Skeleton,
  Spinner,
  StatusMessage,
  ActionMenu,
  Button,
  StatusDot,
} from '@piano/ui'
import { refusedStill } from '../../model/translation-rows'
import { editorLink } from '../editor-link'
import { NotSetUp } from '../NotSetUp'
import type { LineGoal } from './SourceEditor'
import { TextPreview } from './TextPreview'
import { TranslationPane } from './TranslationPane'

const LoadedEditor = loadedPart(() =>
  import('./SourceEditor').then((module) => module.SourceEditor),
)

type View = 'write' | 'preview'

const LINE_SHOWN = 60

const ROUTE = '/shell/admin/texts/$kind/$textId'

const KNOWN_PROBLEMS = [
  'attribute-missing-required',
  'attribute-invalid',
  'attribute-type-invalid',
  'tag-undefined',
  'tag-placement',
  'missing-closing',
] as const

function useProblemWords() {
  const { t } = useTranslation('admin')
  return useCallback(
    ({ id, message }: SourceProblem): string => {
      const known = KNOWN_PROBLEMS.find((each) => each === id)
      if (!known) return message
      const name = /'([^']+)'/.exec(message)?.[1] ?? ''
      return t(`texts.problems.${known}`, { name })
    },
    [t],
  )
}

function useSaid() {
  const { t } = useTranslation(['admin', 'editor', 'common'])
  return (outcome: Exclude<Outcome<unknown>, { kind: 'done' }>, act: 'save' | 'publish') => {
    if (outcome.kind === 'refused')
      return outcome.problem.line === null
        ? t('texts.sourceBrokenAnywhere')
        : t('texts.sourceBroken', { line: outcome.problem.line })
    if (outcome.code === LISTED_UNPUBLISHED) return t('editor:original.listedUnpublished')
    if (outcome.code === SOURCE_CHANGED) return t('texts.changedElsewhere')
    if (outcome.code === SOURCE_TABLES_MISSING) return t('texts.notSetTitle')
    if (act === 'publish')
      return outcome.reason === 'offline' ? t('common:actOffline') : t('texts.publishFailed')
    return outcome.reason === 'offline' ? t('texts.saveOffline') : t('texts.saveFailed')
  }
}

function ProblemStrip({
  problems,
  onGo,
}: {
  problems: readonly SourceProblem[]
  onGo: (line: number) => void
}) {
  const { t } = useTranslation('admin')
  const words = useProblemWords()
  if (problems.length === 0) return null
  return (
    <ul className="flex max-h-42 shrink-0 flex-col overflow-y-auto line-t">
      {problems.map((problem, index) => (
        <li
          key={index}
          role="status"
          className="flex min-h-12 items-center gap-3 px-4 py-2 text-sm leading-tight"
        >
          <StatusDot state="failed" />
          <span className="min-w-0 flex-1">
            {problem.line === null ? null : (
              <span className="font-semibold">{t('texts.line', { line: problem.line })} · </span>
            )}
            {words(problem)}
          </span>
          {problem.line === null ? null : (
            <Button tone="link" className="shrink-0" onClick={() => onGo(problem.line ?? 1)}>
              {t('texts.goTo')}
            </Button>
          )}
        </li>
      ))}
    </ul>
  )
}

function SourcePane({
  editor,
  problems,
}: {
  editor: TextEditor
  problems: readonly SourceProblem[]
}) {
  const { t } = useTranslation('admin')
  const words = useProblemWords()
  const [goal, setGoal] = useState<LineGoal | null>(null)
  const marked = useMemo(
    () =>
      problems.flatMap(({ line, ...rest }) =>
        line === null ? [] : [{ line, message: words({ line, ...rest }) }],
      ),
    [problems, words],
  )
  return (
    <section
      aria-label={t('texts.sourceLabel')}
      className="flex h-[70dvh] min-h-80 flex-col overflow-hidden card lg:h-full"
    >
      <div className="min-h-0 flex-1">
        <LoadedEditor
          waiting={
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <Spinner className="size-6" />
            </div>
          }
          props={{
            value: editor.source,
            label: t('texts.markdown'),
            words: { block: t('texts.tagBlock'), inline: t('texts.tagInline') },
            problems: marked,
            goal,
            onChange: editor.write,
          }}
        />
      </div>
      <ProblemStrip problems={problems} onGo={(line) => setGoal({ line, at: Date.now() })} />
    </section>
  )
}

function useTitle(kind: TextKind, compiled: ReturnType<typeof compiledText>) {
  const { t } = useTranslation('admin')
  const locale = useLocale()
  const fallback = t(`drafts.kinds.${kind}`)
  const current = !compiled.ok
    ? null
    : compiled.value.kind === 'catalog'
      ? fallback
      : localText(compiled.value.value.title, locale) || fallback
  const [kept, setKept] = useState(current)
  if (current !== null && current !== kept) setKept(current)
  return current ?? kept ?? fallback
}

function TextScreen({ kind, id }: { kind: TextKind; id: string }) {
  const { t } = useTranslation('admin')
  const wide = useMediaQuery(LAPTOP)
  const editor = useTextEditor(kind, id)
  const [refused, setRefused] = useState<ReadonlyMap<string, string>>(() => new Map())
  const catalogs = editor.catalogs.ok ? editor.catalogs.value : editor.kept.catalogs
  const refusedLeft = refusedStill(refused, catalogs.ru)
  const unsaved = editor.dirty || refusedLeft
  useBlocker({
    disabled: !unsaved,
    enableBeforeUnload: unsaved,
    shouldBlockFn: async ({ current, next }) => {
      if (current.pathname === next.pathname) return false
      const leaves = await confirm({
        title: t('texts.leaveTitle'),
        body: t('texts.leaveBody'),
        action: t('texts.leave'),
        cancel: t('texts.stay'),
      })
      return !leaves
    },
  })
  const said = useSaid()
  const [language, setLanguage] = useState<Locale>('en')
  const [view, setView] = useState<View>('write')
  const [busy, setBusy] = useState(false)
  const askToPublish = async () => {
    const yes = await confirm({
      title: t('texts.askTitle', { title }),
      body:
        stayEnglish > 0
          ? `${t('texts.askBody')} ${t('texts.askEnglish', { count: stayEnglish })}`
          : t('texts.askBody'),
      action: t('texts.publish'),
      destructive: false,
    })
    if (yes) void publish()
  }
  const refuse = (hash: string, text: string | null) =>
    setRefused((was) => {
      const next = new Map(was)
      if (text === null) next.delete(hash)
      else next.set(hash, text)
      return next
    })
  const source = useDeferredValue(editor.source)
  const compiled = useMemo(() => compiledText(kind, source, catalogs), [kind, source, catalogs])
  const problems = useMemo(() => {
    const marked = sourceProblems(source)
    if (marked.length > 0) return marked
    const refused = problemOfRefusal(compiled)
    return refused ? [refused] : []
  }, [source, compiled])
  const title = useTitle(kind, compiled)

  const importPo = async (picked: File) => {
    const read = editor.importPo('ru', await picked.text())
    if (read.kind === 'broken')
      return say(t('texts.importBroken', { at: read.at.slice(0, LINE_SHOWN) }))
    if (read.kind === 'foreign') return say(t('texts.importFailed'))
    const taken = new Set(read.taken)
    setRefused((was) => new Map([...was].filter(([hash]) => !taken.has(hash))))
    say(t('texts.imported', { count: taken.size }))
  }
  const file = useFileChooser({
    accept: '.po,text/x-gettext-translation',
    onChoose: ([picked]) => void importPo(picked),
  })

  const back = { label: t('texts.back') }
  if (editor.load.state !== 'ready') {
    const failed = editor.load.state === 'failed' ? editor.load : null
    return (
      <div className="flex flex-col gap-4 lg:h-[calc(100dvh-var(--spacing)*16)]">
        <ScreenHeader title={t('sections.texts')} back={back} />
        {failed === null ? (
          <TextSkeleton label={t('loading')} />
        ) : failed.code === SOURCE_TABLES_MISSING ? (
          <NotSetUp onAgain={editor.retry} />
        ) : failed.code === TEXT_UNREADABLE ? (
          <StatusMessage
            kind="failed"
            title={t('texts.unreadableTitle')}
            description={t('texts.unreadableLine')}
            action={
              <Button tone="outline" size="large" render={editorLink({ kind, id })}>
                {t('texts.openEditor')}
              </Button>
            }
          />
        ) : (
          <StatusMessage
            kind={failed.reason === 'offline' ? 'offline' : 'failed'}
            title={failed.reason === 'offline' ? t('offlineTitle') : t('failedTitle')}
            description={failed.reason === 'offline' ? t('offlineLine') : t('failedLine')}
            onRetry={editor.retry}
          />
        )}
      </div>
    )
  }

  const save = async () => {
    setBusy(true)
    const outcome = await editor.save()
    setBusy(false)
    if (outcome.kind !== 'done') return say(said(outcome, 'save'))
    const fuzzy = outcome.value.ru
    say(fuzzy > 0 ? t('texts.savedFuzzy', { count: fuzzy }) : t('texts.savedNone'))
  }
  const publish = async () => {
    setBusy(true)
    let outcome = await editor.publish()
    setBusy(false)
    if (outcome.kind === 'failed' && outcome.code === DRAFT_CHANGED) {
      const overDraft = await confirm({
        title: t('texts.overDraftTitle'),
        body: t('texts.overDraftBody'),
        action: t('texts.overDraft'),
      })
      if (!overDraft) return
      setBusy(true)
      outcome = await editor.publish({ overDraft })
      setBusy(false)
    }
    say(outcome.kind === 'done' ? t('texts.published') : said(outcome, 'publish'))
  }
  const exportPo = () => {
    const name = `${fileTitle(id.replace(/\//g, '-'))}.ru`
    downloadFile(new TextEncoder().encode(editor.exportPo('ru')), name, FILE_FORMATS.po)
    say(t('texts.exported', { file: `${name}.${FILE_FORMATS.po.extension}` }))
  }
  const left = editor.catalogs.ok ? catalogCounts(editor.catalogs.value.ru) : null
  const stayEnglish = left ? left.untranslated + left.fuzzy : 0
  const blocked = busy || problems.length > 0
  const correctFirst = refusedLeft ? t('texts.correctFirst') : undefined

  const languages = (
    <Choice
      label={t('texts.languages')}
      value={language}
      onChange={setLanguage}
      options={[
        { value: 'en', label: t('texts.english') },
        { value: 'ru', label: t('texts.russian') },
      ]}
    />
  )
  const preview = (
    <TextPreview
      compiled={compiled.ok ? compiled.value : null}
      locale={language}
      problem={
        <StatusMessage
          look="line"
          title={
            problems[0]?.line
              ? t('texts.sourceBroken', { line: problems[0].line })
              : t('texts.sourceBrokenAnywhere')
          }
        />
      }
    />
  )
  const writing =
    language === 'en' ? (
      <SourcePane editor={editor} problems={problems} />
    ) : (
      <TranslationPane editor={editor} phone={!wide} refused={refused} onRefused={refuse} />
    )

  return (
    <div className="flex flex-col gap-4 lg:h-[calc(100dvh-var(--spacing)*16)] lg:gap-0">
      <ScreenHeader
        title={title}
        back={back}
        titleStyle="on-page-phone"
        tools={
          <>
            {wide ? <div className="w-60">{languages}</div> : null}
            <Button
              tone="outline"
              disabled={blocked && editor.dirty && !refusedLeft}
              reason={correctFirst ?? (editor.dirty ? undefined : t('texts.nothingToSave'))}
              onClick={() => void save()}
              icon={Save}
              label={t('texts.save')}
            >
              {wide ? t('texts.save') : null}
            </Button>
            <ActionMenu
              label={t('texts.more')}
              actions={[
                { key: 'export', label: t('texts.exportPo'), icon: Upload, onSelect: exportPo },
                {
                  key: 'import',
                  label: t('texts.importPo'),
                  icon: FileUp,
                  onSelect: file.open,
                },
              ]}
            />
            <Button
              tone="primary"
              disabled={blocked && !refusedLeft}
              reason={correctFirst}
              onClick={() => void askToPublish()}
            >
              {t('texts.publish')}
            </Button>
          </>
        }
      />
      <div className="flex flex-col gap-3 lg:ps-12 lg:pb-4">
        {wide ? null : <h2 className="section-title">{title}</h2>}
        <span className="text-sm text-muted-foreground lg:-mt-1">
          {t(`drafts.kinds.${kind}`)} ·{' '}
          {busy
            ? t('texts.saving')
            : unsaved
              ? t('texts.notSaved')
              : editor.kept.published
                ? t('texts.published')
                : t('texts.savedState')}
        </span>
        {wide ? null : (
          <>
            {languages}
            <Choice
              label={t('texts.view')}
              value={view}
              onChange={setView}
              options={[
                { value: 'write', label: t('texts.write') },
                { value: 'preview', label: t('texts.preview') },
              ]}
            />
          </>
        )}
      </div>
      {wide ? (
        <div
          className={
            language === 'en'
              ? 'grid min-h-0 flex-1 grid-cols-2 gap-6 pb-8'
              : 'grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_27.5rem] gap-6 pb-8'
          }
        >
          <div
            className={
              language === 'en'
                ? 'min-h-0'
                : '-m-2 min-h-0 overflow-y-auto p-2 [scrollbar-width:none]'
            }
          >
            {writing}
          </div>
          <div className="min-h-0">{preview}</div>
        </div>
      ) : view === 'write' ? (
        writing
      ) : (
        preview
      )}
      {file.input}
    </div>
  )
}

const SOURCE_LINES = ['w-2/5', 'w-full', 'w-11/12', 'w-4/5', 'w-1/3', 'w-full', 'w-3/4'] as const

function TextSkeleton({ label }: { label: string }) {
  const lines = (
    <div className="flex flex-col gap-4 card p-4 lg:h-full">
      {SOURCE_LINES.map((width, line) => (
        <Skeleton key={line} className={`h-4 ${width}`} />
      ))}
    </div>
  )
  return (
    <div role="status" aria-label={label} className="flex flex-col gap-3 lg:min-h-0 lg:flex-1">
      <Skeleton className="h-3.5 w-32 lg:ms-12" />
      <Skeleton shape="control" className="h-13 lg:hidden" />
      <Skeleton shape="control" className="h-13 lg:hidden" />
      <div className="lg:grid lg:min-h-0 lg:flex-1 lg:grid-cols-2 lg:gap-6 lg:pb-8">
        {lines}
        <div className="max-lg:hidden">{lines}</div>
      </div>
    </div>
  )
}

export function TextEditorPage() {
  const { kind, textId } = useParams({ from: ROUTE })
  if (!isTextKind(kind)) return null
  return <TextScreen key={`${kind} ${textId}`} kind={kind} id={textId} />
}
