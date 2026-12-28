import type { Group as AdminGroup } from '@/shared/api/admin'
import { Flag } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { FeatureSwitch, Group as LearnerGroup, SwitchState } from '@/shared/api/admin'
import { useAdmin } from '@/shared/lib/admin'
import { Group, Choice, StatusMessage, NameDialog, ActionMenu } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { Input } from '@piano/ui/primitives/input'
import { SettingsScreen } from '@/widgets/settings-screen'
import { useChangeProblem } from '../model/use-change-problem'
import { createVisitMemory, useLoaded } from '@/shared/lib'
import { FailureLine, LoadedState } from './LoadedState'

const VISITS = createVisitMemory<{
  switches: readonly FeatureSwitch[]
  groups: readonly AdminGroup[]
}>()

const STATES = ['everyone', 'nobody', 'groups'] as const satisfies readonly SwitchState[]
const KEY = /^[a-z][a-z0-9-]{1,40}$/

const slug = (words: string) =>
  words
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 41)

export function SwitchesTab() {
  const { t } = useTranslation('admin')
  const admin = useAdmin()
  const load = useCallback(async () => {
    const [switches, groups] = await Promise.all([admin.switches(), admin.groups()])
    if (!switches.ok) return switches
    if (!groups.ok) return groups
    return { ok: true as const, value: { switches: switches.value, groups: groups.value } }
  }, [admin])
  const { loaded, reload } = useLoaded(load, { memory: VISITS, source: admin })
  const { problem, after } = useChangeProblem(reload)
  const save = (feature: FeatureSwitch) => void admin.saveSwitch(feature).then(after)
  const [naming, setNaming] = useState<string | null>(null)
  const [typedKey, setTypedKey] = useState<string | null>(null)
  const label = (naming ?? '').trim()
  const key = typedKey ?? slug(label)
  const open = () => {
    setNaming('')
    setTypedKey(null)
  }
  const create = () => {
    if (!label || !KEY.test(key)) return
    void admin.saveSwitch({ key, label, state: 'nobody', groups: [] }).then((result) => {
      if (result.ok) setNaming(null)
      after(result)
    })
  }
  return (
    <SettingsScreen
      title={t('sections.flags')}
      actions={
        loaded.kind === 'ready' && loaded.value.switches.length > 0 ? (
          <ActionMenu
            label={t('switches.new')}
            button="create"
            actions={[{ key: 'new', label: t('switches.new'), onSelect: open }]}
          />
        ) : null
      }
    >
      {problem ? <FailureLine reason={problem} /> : null}
      <LoadedState loaded={loaded} reload={reload}>
        {({ switches, groups }) =>
          switches.length === 0 ? (
            <StatusMessage
              icon={Flag}
              title={t('switches.none')}
              action={
                <Button size="lg" onClick={open}>
                  {t('switches.new')}
                </Button>
              }
            />
          ) : (
            <Group>
              {switches.map((feature) => (
                <div key={feature.key} className="flex flex-col gap-3 py-3 ps-4 pe-3">
                  <div className="flex min-w-0 flex-col gap-0.5 leading-natural">
                    <span className="truncate font-semibold">{feature.label}</span>
                    <span className="truncate font-mono text-footnote text-muted-foreground">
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
      <NameDialog
        open={naming !== null}
        onOpenChange={(next) => (next ? open() : setNaming(null))}
        title={t('switches.new')}
        nameLabel={t('switches.turnsOn')}
        name={naming ?? ''}
        maxLength={120}
        onName={setNaming}
        submitLabel={t('switches.create')}
        onSubmit={create}
      >
        <Group surface="bare" tag="h3" title={t('switches.key')}>
          <Input
            aria-label={t('switches.key')}
            value={key}
            autoCapitalize="none"
            spellCheck={false}
            className="font-mono"
            aria-invalid={key !== '' && !KEY.test(key)}
            onChange={(event) => setTypedKey(event.target.value)}
          />
          {key !== '' && !KEY.test(key) ? (
            <p className="text-sm text-destructive">{t('switches.invalidKey')}</p>
          ) : null}
        </Group>
      </NameDialog>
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
