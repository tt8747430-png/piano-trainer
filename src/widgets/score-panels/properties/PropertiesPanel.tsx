import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  nudgeable,
  restForField,
  spellNotesAcross,
  useEditorState,
  useScoreEditorContext,
  type EditorAction,
} from '@/features/edit-score'
import { Button, Choice, Group, Picker, Row, SearchBox } from '@piano/ui'
import { queryMatcher } from '@piano/ui/lib'
import { PROPERTY_GROUPS, propertiesOf, type Property } from './properties'
import { SelectionCard } from './SelectionCard'

const SEARCH_FROM = 8

export function PropertiesPanel({ acts }: { acts?: ReactNode }) {
  const { t, i18n } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const state = useEditorState((now) => now)
  const { mark } = state
  const chosen = mark !== null || spellNotesAcross(state).length > 0
  const restMarked = restForField(state, 'words')?.marks !== undefined
  const offered = propertiesOf(state, t, i18n.language)
  const [query, setQuery] = useState('')
  const [activeOnly, setActiveOnly] = useState(false)
  const searchable = offered.length > SEARCH_FROM
  const asked = searchable ? query.trim() : ''
  const listed = offered.filter((row) => !searchable || !activeOnly || row.active)
  const shown = listed.filter(
    queryMatcher(listed, (row) => [row.label, t(`properties.groups.${row.group}`)], asked),
  )
  return (
    <div className="@container">
      <header className="sticky top-0 z-raised flex flex-wrap items-center gap-2 @3xl:flex-nowrap bg-(--ground,var(--background)) pt-2 pb-3">
        {chosen || restMarked ? (
          <SelectionCard />
        ) : (
          <p className="min-w-0 flex-1 basis-40 text-base text-pretty text-muted-foreground">
            {t('properties.none')}
          </p>
        )}
        {acts ? <span className="flex shrink-0 @3xl:order-last">{acts}</span> : null}
        {chosen && searchable ? (
          <div className="flex min-w-0 basis-full flex-wrap items-center gap-2 @3xl:basis-auto @3xl:flex-nowrap">
            <div className="grow basis-40">
              <SearchBox value={query} onChange={setQuery} label={t('properties.search')} />
            </div>
            <div className="basis-full @sm:basis-auto">
              <Choice
                label={t('properties.show')}
                value={activeOnly ? 'active' : 'all'}
                options={[
                  { value: 'all', label: t('properties.all') },
                  { value: 'active', label: t('properties.active') },
                ]}
                onChange={(value) => setActiveOnly(value === 'active')}
              />
            </div>
          </div>
        ) : null}
        {nudgeable(mark) ? (
          <div className="basis-full @3xl:basis-auto">
            <Choice
              label={t('properties.scope')}
              value={state.moveScope}
              options={[
                { value: 'local', label: t('properties.local') },
                { value: 'global', label: t('properties.global') },
              ]}
              onChange={(value) =>
                actions.dispatch({
                  type: 'moveScope',
                  scope: value === 'local' ? 'local' : 'global',
                })
              }
            />
          </div>
        ) : null}
      </header>
      {restMarked && !chosen ? (
        <p className="text-base text-pretty text-muted-foreground">{t('properties.none')}</p>
      ) : null}
      {chosen ? (
        <div className="flex flex-col gap-4 @xl:block @xl:columns-[15rem] @xl:gap-4 @xl:*:mb-4 @xl:*:break-inside-avoid">
          {shown.length === 0 ? (
            <p className="px-1 text-base text-muted-foreground">
              {asked ? t('properties.noneFound', { query: asked }) : t('properties.noneActive')}
            </p>
          ) : null}
          {PROPERTY_GROUPS.map((group) => {
            const own = shown.filter((row) => row.group === group)
            if (own.length === 0) return null
            return (
              <Group key={group} surface="bare" title={t(`properties.groups.${group}`)}>
                <Group>
                  {own.map((row) => (
                    <ScoreProperty
                      key={row.id}
                      row={row}
                      onAct={actions.dispatch}
                      onClear={() => actions.dispatch(row.clear)}
                    />
                  ))}
                </Group>
              </Group>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}

const STANDARD = 'standard'

function ScoreProperty({
  row,
  onAct,
  onClear,
}: {
  row: Property
  onAct: (act: EditorAction) => void
  onClear: () => void
}) {
  const { t } = useTranslation('editor')
  const { pick, offset } = row
  if (pick)
    return (
      <Row
        as="static"
        title={row.label}
        control={
          <Picker<string>
            look="quiet"
            align="end"
            label={row.label}
            value={row.active ? (pick.value ?? '') : STANDARD}
            options={[
              { value: STANDARD, label: pick.standard ?? t('properties.standard') },
              ...pick.options.map(({ value, label }) => ({ value, label })),
            ]}
            onChange={(value) => {
              if (value === STANDARD) {
                if (row.active) onClear()
                return
              }
              const choice = pick.options.find((each) => each.value === value)
              if (choice && !(row.active && value === pick.value)) onAct(choice.act)
            }}
          />
        }
      />
    )
  if (offset)
    return (
      <div>
        <Row as="static" title={row.label} value={offset.said} />
        {row.active ? (
          <div className="flex flex-wrap gap-2 px-(--line-inset) pb-3">
            <Button tone="quiet" onClick={onClear}>
              {t('properties.reset')}
            </Button>
            {offset.acts.map((each) => (
              <Button key={each.label} tone="quiet" onClick={() => onAct(each.act)}>
                {each.label}
              </Button>
            ))}
          </div>
        ) : null}
      </div>
    )
  return <Row as="switch" title={row.label} checked={row.active} onCheckedChange={onClear} />
}
