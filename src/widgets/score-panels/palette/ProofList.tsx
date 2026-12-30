import { useTranslation } from 'react-i18next'
import {
  barBeatOf,
  proofId,
  useEditorState,
  useScoreEditorContext,
  type ProofIssue,
} from '@/features/edit-score'
import { meterAt } from '@/entities/piece'
import { beatUnit, TICKS_PER_BEAT } from '@piano/music'
import { Check } from 'lucide-react'
import { Listbox } from '@piano/ui'
import { MusicSign } from '@piano/ui/music'
import { useProofIssues } from './use-proof-issues'

function ProofPlace({ issue }: { issue: ProofIssue }) {
  const { t } = useTranslation('editor')
  const draft = useEditorState((state) => state.draft)
  const { bar, beat } = barBeatOf(draft, issue.at)
  if (issue.by === undefined) return t('comments.where', { bar, beat })
  const sign = issue.by > 0 ? '+' : '−'
  const beats = Math.round((Math.abs(issue.by) / TICKS_PER_BEAT) * 100) / 100
  return (
    <>
      {t('proof.bar', { bar })} · {sign}
      {t('proof.beats', { beats })}{' '}
      <MusicSign sign={{ note: beatUnit(meterAt(draft, issue.at)) }} />
    </>
  )
}

export function ProofList() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const issues = useProofIssues()
  const caret = useEditorState((state) => state.caret)
  const layer = useEditorState((state) => state.layer)
  if (issues.length === 0)
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Check aria-hidden className="size-4 shrink-0" />
        {t('proof.none')}
      </p>
    )
  const current = issues.find(
    (issue) => issue.at === caret && (issue.layer === null || issue.layer === layer),
  )
  return (
    <Listbox
      label={t('palette.category.proofreading')}
      value={current ? proofId(current) : null}
      onChange={(id) => {
        const issue = issues.find((each) => proofId(each) === id)
        if (!issue) return
        actions.dispatch({
          type: 'place',
          tick: issue.at,
          layer: issue.layer ?? layer,
        })
      }}
      options={issues.map((issue) => ({
        value: proofId(issue),
        label: t(`proof.${issue.kind}`),
        face: (
          <span className="flex min-w-0 flex-col gap-1">
            <span className="text-sm">{t(`proof.${issue.kind}`)}</span>
            <span className="text-sm text-muted-foreground">
              <ProofPlace issue={issue} />
            </span>
          </span>
        ),
      }))}
    />
  )
}
