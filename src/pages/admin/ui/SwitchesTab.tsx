import { Plus, Flag } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  KEY_TAKEN,
  type FeatureSwitch,
  type Group as LearnerGroup,
  type SwitchState,
} from '@/shared/api/admin'
import type { NetFailure } from '@/shared/api/network'
import { useAdmin } from '@/shared/lib/admin'
import {
  Group,
  Choice,
  StatusMessage,
  ActionMenu,
  Button,
  Skeleton,
  Field,
  Dialog,
} from '@piano/ui'
import { SettingsScreen } from '@/widgets/settings-screen'
import { keyFor, keyProblem, type KeyProblem } from '../model/switch-key'
import { useChangeProblem } from '../model/use-change-problem'
import { useSwitchEdits } from '../model/use-switch-edits'
import { createVisitMemory, useLoaded } from '@/shared/lib'
import { FailureLine, LoadedState } from './LoadedState'

const VISITS = createVisitMemory<{
  switches: readonly FeatureSwitch[]
  groups: readonly LearnerGroup[]
}>()

const STATES = ['everyone', 'nobody', 'groups'] as const satisfies readonly SwitchState[]
const NO_SWITCHES: readonly FeatureSwitch[] = []

const KEY_WORDS = {
  empty: 'switches.noKey',
  invalid: 'switches.invalidKey',
  taken: 'switches.takenKey',
} as const satisfies Record<KeyProblem, string>

const NOT_CREATED = {
  offline: 'switches.createOffline',
  refused: 'switches.createFailed',
  failed: 'switches.createFailed',
} as const satisfies Record<NetFailure, string>

const FEATURE = 'flex flex-col gap-3 px-4 py-3'
const FEATURE_NAMES = 'flex min-w-0 flex-col gap-1 leading-tight'

function SwitchesSkeleton() {
  return (
    <Group>
      {[0, 1, 2].map((feature) => (
        <div key={feature} aria-hidden className={FEATURE}>
          <div className={FEATURE_NAMES}>
            <span className="flex min-h-[1lh] items-center">
              <Skeleton className="h-4 w-40" />
            </span>
            <span className="flex min-h-[1lh] items-center text-sm">
              <Skeleton className="h-3.5 w-28" />
            </span>
          </div>
          <Skeleton shape="control" className="h-13 lg:h-11" />
        </div>
      ))}
    </Group>
  )
}

export function SwitchesTab() {
  const { t } = useTranslation(['admin', 'common'])
  const admin = useAdmin()
  const load = useCallback(async () => {
    const [switches, groups] = await Promise.all([admin.switches(), admin.groups()])
    if (!switches.ok) return switches
    if (!groups.ok) return groups
    return { ok: true as const, value: { switches: switches.value, groups: groups.value } }
  }, [admin])
  const { loaded, reload } = useLoaded(load, { memory: VISITS, source: admin })
  const { problem, after } = useChangeProblem(reload)
  const { switches, save } = useSwitchEdits(
    loaded.kind === 'ready' ? loaded.value.switches : NO_SWITCHES,
    after,
  )
  const [naming, setNaming] = useState<string | null>(null)
  const [typedKey, setTypedKey] = useState<string | null>(null)
  const label = (naming ?? '').trim()
  const key = typedKey ?? keyFor(label)
  const wrongKey = keyProblem(
    key,
    switches.map((each) => each.key),
  )
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState<KeyProblem | NetFailure | null>(null)
  const open = () => {
    setNaming('')
    setTypedKey(null)
    setFailure(null)
  }
  const create = async () => {
    setBusy(true)
    const result = await admin.createSwitch(key, label)
    setBusy(false)
    if (result.ok) setNaming(null)
    else setFailure(result.code === KEY_TAKEN ? 'taken' : result.reason)
    reload()
  }
  return (
    <SettingsScreen
      title={t('sections.flags')}
      actions={
        switches.length > 0 ? (
          <ActionMenu
            label={t('switches.new')}
            icon={Plus}
            tone="primary"
            actions={[{ key: 'new', label: t('switches.new'), onSelect: open }]}
          />
        ) : null
      }
    >
      {problem ? <FailureLine reason={problem} /> : null}
      <LoadedState loaded={loaded} reload={reload} skeleton={<SwitchesSkeleton />}>
        {({ groups }) =>
          switches.length === 0 ? (
            <StatusMessage
              icon={Flag}
              title={t('switches.none')}
              action={
                <Button onClick={open} size="large">
                  {t('switches.new')}
                </Button>
              }
            />
          ) : (
            <Group>
              {switches.map((feature) => (
                <div key={feature.key} className={FEATURE}>
                  <div className={FEATURE_NAMES}>
                    <span className="truncate font-semibold">{feature.label}</span>
                    <span className="truncate font-mono text-sm text-muted-foreground">
                      {feature.key}
                    </span>
                  </div>
                  <Choice
                    label={t('switches.stateOf', { feature: feature.label })}
                    value={feature.state}
                    options={STATES.map((state) => ({
                      value: state,
                      label: t(`switches.states.${state}`),
                    }))}
                    onChange={(state) => save({ ...feature, state })}
                  />
                  {feature.state === 'groups' ? (
                    <GroupChips feature={feature} groups={groups} onChange={save} />
                  ) : null}
                </div>
              ))}
            </Group>
          )
        }
      </LoadedState>
      <Dialog
        open={naming !== null}
        onOpenChange={(next) => (next ? open() : setNaming(null))}
        title={t('switches.new')}
        submit={{
          label: t('switches.create'),
          onSubmit: () => void create(),
          reason: !label ? t('common:notYet.name') : wrongKey ? t(KEY_WORDS[wrongKey]) : undefined,
          busy,
          error: failure ? t({ ...KEY_WORDS, ...NOT_CREATED }[failure]) : undefined,
        }}
      >
        <Field
          holds="name"
          label={t('switches.turnsOn')}
          value={naming ?? ''}
          maxLength={120}
          onChange={(words) => {
            setNaming(words)
            setFailure(null)
          }}
        />
        <Field
          label={t('switches.key')}
          value={key}
          autoCapitalize="none"
          spellCheck={false}
          problem={wrongKey && wrongKey !== 'empty' ? t(KEY_WORDS[wrongKey]) : undefined}
          onChange={(typed) => {
            setTypedKey(typed)
            setFailure(null)
          }}
        />
      </Dialog>
    </SettingsScreen>
  )
}

function GroupChips({
  feature,
  groups,
  onChange,
}: {
  feature: FeatureSwitch
  groups: readonly LearnerGroup[]
  onChange: (feature: FeatureSwitch) => void
}) {
  const { t } = useTranslation('admin')
  if (groups.length === 0)
    return <p className="text-sm text-muted-foreground">{t('switches.noGroups')}</p>
  return (
    <Choice
      look="chips"
      multiple
      label={t('switches.groups')}
      value={feature.groups}
      options={groups.map((group) => ({ value: group.id, label: group.name }))}
      onChange={(ids) => onChange({ ...feature, groups: ids })}
    />
  )
}
