import { hundredths } from '@/shared/lib'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  barBeatOf,
  proofId,
  useEditorState,
  useMovementKey,
  useEditorActions,
  type ProofIssue,
} from '@/features/edit-score'
import { setIssueIgnored } from '@/features/manage-items'
import { meterAt, usePiecesStoreApi } from '@/entities/piece'
import { beatUnit, TICKS_PER_BEAT } from '@piano/music'
import { Check, Eye, EyeOff } from 'lucide-react'
import { Button, Group, Listbox, Picker, Row, sayUndo } from '@piano/ui'
import { cn } from '@piano/ui/lib'
import { MusicSign } from '@piano/ui/music'
import { useProofIssues } from './use-proof-issues'

function ProofPlace({ issue }: { issue: ProofIssue }) {
  const { t } = useTranslation('editor')
  const draft = useEditorState((state) => state.draft)
  const { bar, beat } = barBeatOf(draft, issue.at)
  if (issue.by === undefined) return t('comments.where', { bar, beat })
  const sign = issue.by > 0 ? '+' : '−'
  const beats = hundredths(Math.abs(issue.by) / TICKS_PER_BEAT)
  return (
    <>
      {t('proof.bar', { bar })} · {sign}
      {t('proof.beats', { beats })}{' '}
      <MusicSign sign={{ note: beatUnit(meterAt(draft, issue.at)) }} />
    </>
  )
}

const SHOWN = {
  bars: ['barLong', 'barShort'],
  range: ['tooHigh', 'tooLow'],
  hands: ['tooWide', 'tooMany'],
  repeats: [
    'noRepeatEnd',
    'noSegno',
    'noCoda',
    'noToCoda',
    'noFine',
    'endingNumber',
    'endingRepeat',
  ],
  doubled: ['sameTime', 'sameTempo', 'sameDynamic'],
  missing: ['noDynamic'],
} as const satisfies Record<string, readonly ProofIssue['kind'][]>

type Shown = keyof typeof SHOWN
const SHOWN_KINDS = [
  'bars',
  'range',
  'hands',
  'repeats',
  'doubled',
  'missing',
] as const satisfies readonly Shown[]

const isOf = (shown: Shown | 'all', { kind }: ProofIssue): boolean =>
  shown === 'all' || SHOWN[shown].some((each) => each === kind)

export function ProofList() {
  const { t } = useTranslation('editor')
  const actions = useEditorActions()
  const store = usePiecesStoreApi()
  const movement = useMovementKey()
  const { open, ignored } = useProofIssues()
  const caret = useEditorState((state) => state.caret)
  const layer = useEditorState((state) => state.layer)
  const [shown, setShown] = useState<Shown | 'all'>('all')
  const [picked, setPicked] = useState<string | null>(null)
  const [withIgnored, setWithIgnored] = useState(false)
  const listed = [...open, ...(withIgnored ? ignored : [])]
    .filter((issue) => isOf(shown, issue))
    .sort((a, b) => a.at - b.at)
  const here = listed.filter(
    (issue) => issue.at === caret && (issue.layer === null || issue.layer === layer),
  )
  const current = here.find((issue) => proofId(issue) === picked) ?? here[0]
  const left = current !== undefined && ignored.includes(current)
  const setIgnored = (issue: ProofIssue, on: boolean) => {
    setIssueIgnored(store, movement, proofId(issue), on)
    if (on)
      sayUndo(t('proof.ignored'), () => setIssueIgnored(store, movement, proofId(issue), false))
  }
  const found = open.length + ignored.length > 0
  return (
    <div className="flex flex-col gap-4">
      {found && (
        <Picker
          label={t('proof.show')}
          value={shown}
          options={[
            { value: 'all', label: t('proof.all') },
            ...SHOWN_KINDS.map((value) => ({ value, label: t(`proof.${value}`) })),
          ]}
          onChange={setShown}
        />
      )}
      {listed.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Check aria-hidden className="size-4 shrink-0" />
          {t(open.length > 0 ? 'proof.noneOfKind' : 'proof.none')}
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          <Listbox
            label={t('palette.category.proofreading')}
            value={current ? proofId(current) : null}
            onChange={(id) => {
              const issue = listed.find((each) => proofId(each) === id)
              if (!issue) return
              setPicked(id)
              actions.dispatch({ type: 'place', tick: issue.at, layer: issue.layer ?? layer })
            }}
            options={listed.map((issue) => ({
              value: proofId(issue),
              label: t(`proof.${issue.kind}`),
              face: (
                <span className="flex min-w-0 flex-col gap-1">
                  <span
                    className={cn('text-sm', ignored.includes(issue) && 'text-muted-foreground')}
                  >
                    {t(`proof.${issue.kind}`)}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    <ProofPlace issue={issue} />
                  </span>
                </span>
              ),
            }))}
          />
          <Button
            tone="quiet"
            icon={left ? Eye : EyeOff}
            reason={current ? undefined : t('proof.chooseIssue')}
            onClick={() => current && setIgnored(current, !left)}
          >
            {t(left ? 'proof.restore' : 'proof.ignore')}
          </Button>
        </div>
      )}
      {ignored.length > 0 && (
        <Group>
          <Row
            as="switch"
            title={t('proof.showIgnored')}
            checked={withIgnored}
            onCheckedChange={setWithIgnored}
          />
        </Group>
      )}
    </div>
  )
}
