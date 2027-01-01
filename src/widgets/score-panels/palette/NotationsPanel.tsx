import { GroupsHeaded } from '@piano/ui/music'
import { Tabs } from '@base-ui/react/tabs'
import { Keyboard, PanelRightClose, X } from 'lucide-react'
import { NOTATIONS_PANEL } from '@/entities/views'
import {
  type SheetField,
  useEditorActions,
  useScoreEditorContext,
  useCommand,
  isNotationCategory,
  NOTATION_CATEGORIES,
  type PaletteCategory,
} from '@/features/edit-score'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { selectPaletteCategory, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setPaletteCategory } from '@/features/preferences'
import { cn } from '@piano/ui/lib'
import {
  Button,
  TabPanel,
  ToolsPaused,
  Toolbar,
  PanelEdge,
  RAIL_PLACE,
  HiddenPanel,
  usePanelHidden,
} from '@piano/ui'
import { ToolbarItem } from '@piano/ui/primitives/toolbar'
import { OCTAVE_LINES } from './key-lists'
import { KeyAccidentalKeys } from './AccidentalKeys'
import { useProofIssues } from './use-proof-issues'
import { PaletteAt } from './PaletteAt'
import { PaletteReason } from './PaletteReason'
import { SIGN_FACE } from './palette-place'
import { NamesKey } from './NamesKey'
import { CommandKeys, HeadedPickerGroup, KeyGroup, PaletteSection } from './palette-keys'
import { CategorySign } from './CategorySign'
import { CategoryColumns, TypedTools } from './palette-tools'
import { useCategoryWait } from './use-category-wait'

const POPOVERS = [
  { field: 'clef' },
  { field: 'key' },
  { field: 'time' },
  { field: 'tempo' },
  { field: 'dynamic', sign: 'ppp', face: 'term' },
  { field: 'ornaments', sign: 'tr', face: 'term' },
  { field: 'techniques', sign: 'pizz.', face: 'term' },
  { field: 'holds' },
  { field: 'bars', sign: '+|', face: 'serif' },
  { field: 'repeats', sign: 'D.C.', face: 'serif' },
  { field: 'text' },
  { field: 'lyrics', sign: 'la', face: 'term' },
  { field: 'chord', sign: 'C⁷', face: 'serif' },
  { field: 'fingering', sign: '1', face: 'sans' },
  { field: 'figures', sign: '⁶₄', face: 'serif' },
] as const satisfies readonly (
  | { field: SheetField['kind'] & PaletteCategory }
  | { field: SheetField['kind']; sign: string; face: keyof typeof SIGN_FACE }
)[]

function NotationFieldKey({ popover }: { popover: (typeof POPOVERS)[number] }) {
  const { field } = popover
  const { t } = useTranslation('editor')
  const { label: name, state, reason, run } = useCommand(`score/field-${field}`)
  const why = state.enabled ? undefined : reason
  return (
    <ToolbarItem>
      <button
        type="button"
        title={why ? `${name} · ${why}` : name}
        aria-disabled={why === undefined ? undefined : true}
        onClick={why === undefined ? () => run('pointer') : undefined}
        className={cn(
          RAIL_PLACE,
          'aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground/40',
        )}
      >
        {'sign' in popover ? (
          <span aria-hidden className={cn(SIGN_FACE[popover.face], ZONE_FACE)}>
            {popover.sign}
          </span>
        ) : (
          <CategorySign category={popover.field} className={ZONE_FACE} />
        )}
        <span aria-hidden>{t(`palette.short.${field === 'dynamic' ? 'dynamics' : field}`)}</span>
        <span className="sr-only">{name}</span>
        {why ? <span className="sr-only">{why}</span> : null}
      </button>
    </ToolbarItem>
  )
}

const ZONE_FACE =
  'grid h-6 w-full grid-rows-[--spacing(6)] place-items-center leading-none *:data-[slot=smufl-glyph]:size-11'
const NEW_GROUP =
  'mt-2 before:absolute before:inset-x-2 before:-top-1.5 before:h-px before:bg-border'

const WITHOUT_NAMES: readonly PaletteCategory[] = ['time', 'proofreading']

const STARTS_GROUP: readonly PaletteCategory[] = ['dynamics', 'repeats', 'techniques', 'comments']

function ProofCount() {
  const { t } = useTranslation('editor')
  const { length } = useProofIssues().open
  return length === 0 ? null : (
    <span className="absolute top-0.5 right-2 grid h-5 min-w-5 place-items-center rounded-full bg-destructive px-1 text-xs font-semibold text-destructive-foreground tabular-nums">
      <span aria-hidden>{length}</span>
      <span className="sr-only">{t('proof.count', { count: length })}</span>
    </span>
  )
}

export function NotationsPanel({
  open,
  onOpen,
}: {
  open: boolean
  onOpen: (open: boolean) => void
}) {
  const { t } = useTranslation(['editor', 'common'])
  const actions = useEditorActions()
  const { takes } = useScoreEditorContext()
  const [popovers, setPopovers] = useState(false)
  const settings = useSettingsStoreApi()
  const saved = useSettings(selectPaletteCategory)
  const category = isNotationCategory(saved) ? saved : 'clef'
  const waits = useCategoryWait(category)
  const title = t(`palette.category.${category}`)
  const { hidden, setHidden, strip, hider } = usePanelHidden(NOTATIONS_PANEL.panel)
  if (hidden)
    return (
      <HiddenPanel
        name={t('panels.notations')}
        tip={t('common:showPanel', { panel: t('panels.notations') })}
        side="right"
        ref={strip}
        onShow={() => setHidden(false)}
      />
    )
  const edge = (
    <PanelEdge
      {...NOTATIONS_PANEL}
      side="left"
      label={t('common:resize.width')}
      folded={!open}
      onFold={(folded) => onOpen(!folded)}
    />
  )
  return (
    <Tabs.Root value={open ? category : null} orientation="vertical" className="contents">
      {open ? (
        <TabPanel
          value={category}
          className="relative flex min-h-0 w-(--panel-notations) shrink-0 flex-col bg-card line-s"
        >
          <header className="flex h-14 shrink-0 items-center gap-1 ps-4 pe-2 line-b">
            <h2 className="part-title line-clamp-2 min-w-0 flex-1 leading-tight">{title}</h2>
            {WITHOUT_NAMES.includes(category) ? null : <NamesKey />}
            <Button
              tone="ghost"
              icon={X}
              label={t('common:hidePanel')}
              onClick={() => onOpen(false)}
            />
          </header>
          <fieldset
            disabled={takes.stage !== 'idle'}
            className="scroll-fade-end flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-4 pt-3 pb-6"
          >
            <GroupsHeaded value={HeadedPickerGroup}>
              <CategoryColumns category={category}>
                <PaletteAt at="zone">
                  <PaletteSection category={category} title={title}>
                    <ToolsPaused value={waits}>
                      <TypedTools category={category} />
                    </ToolsPaused>
                    {category === 'clef' ? (
                      <KeyGroup fold="clef/octaves" title={t('palette.octaveLines')}>
                        <CommandKeys commands={OCTAVE_LINES} />
                      </KeyGroup>
                    ) : category === 'key' ? (
                      <KeyGroup fold="key/accidentals" title={t('scoreMenu.accidentals')}>
                        <KeyAccidentalKeys />
                      </KeyGroup>
                    ) : null}
                  </PaletteSection>
                </PaletteAt>
              </CategoryColumns>
            </GroupsHeaded>
          </fieldset>
          <PaletteReason category={category} className="px-4 py-3" />
          {edge}
        </TabPanel>
      ) : null}
      <div className="relative flex min-h-0 w-rail shrink-0 flex-col bg-card line-s">
        {open ? null : edge}
        <fieldset disabled={takes.stage !== 'idle'} className="contents">
          {popovers ? (
            <Toolbar
              vertical
              label={t('palette.popovers')}
              className="scroll-fade-end flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto py-2 scrollbar-none"
            >
              {POPOVERS.map((popover) => (
                <NotationFieldKey key={popover.field} popover={popover} />
              ))}
              <ToolbarItem>
                <button
                  type="button"
                  title={t('barline.rehearsalMark')}
                  onClick={() => actions.dispatch({ type: 'barMarks', choice: 'rehearsalMark' })}
                  className={RAIL_PLACE}
                >
                  <span aria-hidden className={cn(SIGN_FACE.sans, ZONE_FACE)}>
                    A
                  </span>
                  <span aria-hidden>{t('palette.short.rehearsal')}</span>
                  <span className="sr-only">{t('barline.rehearsalMark')}</span>
                </button>
              </ToolbarItem>
            </Toolbar>
          ) : (
            <Tabs.List
              aria-label={t('palette.notationsToolbox')}
              className="scroll-fade-end flex min-h-0 flex-1 flex-col overflow-y-auto py-1 scrollbar-none"
            >
              {NOTATION_CATEGORIES.map((each) => {
                const name = t(`palette.category.${each}`)
                const chosen = open && each === category
                return (
                  <Tabs.Tab
                    key={each}
                    value={each}
                    title={name}
                    onClick={(event) => {
                      event.currentTarget.scrollIntoView({ block: 'nearest' })
                      if (chosen) return onOpen(false)
                      setPaletteCategory(settings, each)
                      onOpen(true)
                    }}
                    className={cn(
                      RAIL_PLACE,
                      'min-h-11 shrink gap-0',
                      STARTS_GROUP.includes(each) && NEW_GROUP,
                    )}
                  >
                    <CategorySign category={each} className={ZONE_FACE} />
                    <span aria-hidden>{t(`palette.short.${each}`)}</span>
                    <span className="sr-only">{name}</span>
                    {each === 'proofreading' && <ProofCount />}
                  </Tabs.Tab>
                )
              })}
            </Tabs.List>
          )}
        </fieldset>
        <div className="flex shrink-0 justify-center gap-1 py-1 line-t">
          <Button
            tone="ghost"
            icon={Keyboard}
            label={t('palette.popovers')}
            pressed={popovers}
            onClick={() => setPopovers(!popovers)}
          />
          <Button
            ref={hider}
            tone="ghost"
            icon={PanelRightClose}
            label={t('common:hidePanel')}
            title={t('common:hideNamed', { panel: t('panels.notations') })}
            onClick={() => setHidden(true)}
          />
        </div>
      </div>
    </Tabs.Root>
  )
}
