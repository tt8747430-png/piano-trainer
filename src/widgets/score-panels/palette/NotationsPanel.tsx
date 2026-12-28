import { COARSE_REACH, GroupsHeaded } from '@piano/ui/music'
import { Tabs } from '@base-ui/react/tabs'
import { Keyboard, Palette, PanelRightClose } from 'lucide-react'
import {
  type SheetField,
  chosenNotes,
  useEditorState,
  useScoreEditorContext,
  useCommand,
  isNotationCategory,
  categoryWait,
  NOTATION_CATEGORIES,
  type PaletteCategory,
} from '@/features/edit-score'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { selectPaletteCategory, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setPaletteCategory } from '@/features/preferences'
import { cn } from '@piano/ui/lib'
import { TabPanel, ToolsPaused, Toolbar, PanelEdge, HiddenPanel, usePanelHidden } from '@piano/ui'
import { ToolbarItem } from '@piano/ui/primitives/toolbar'
import { LineKeys } from './LineKeys'
import { KeyAccidentalKeys } from './NoteKeys'
import { ToolbarHere, InZone, SIGN_FACE } from './palette-form'
import { NamesKey } from './NamesKey'
import { KeyGrid, PaletteSection } from './palette-keys'
import { CategorySign } from './CategorySign'
import { CategoryColumns, Laid, TypedTools } from './palette-tools'

const POPOVERS = [
  { field: 'clef', sign: '𝄞', face: 'music' },
  { field: 'key', sign: '♯♯', face: 'sans' },
  { field: 'time', sign: '4/4', face: 'serif' },
  { field: 'tempo', sign: '♩=', face: 'sans' },
  { field: 'dynamic', sign: 'ppp', face: 'term' },
  { field: 'ornaments', sign: 'tr', face: 'term' },
  { field: 'techniques', sign: 'pizz.', face: 'term' },
  { field: 'holds', sign: '𝄐', face: 'music' },
  { field: 'bars', sign: '+|', face: 'serif' },
  { field: 'repeats', sign: 'D.C.', face: 'serif' },
  { field: 'text', sign: 'Aa', face: 'sans' },
  { field: 'lyrics', sign: 'la', face: 'term' },
  { field: 'chord', sign: 'C⁷', face: 'serif' },
  { field: 'fingering', sign: '1', face: 'sans' },
  { field: 'figures', sign: '⁶₄', face: 'serif' },
] as const satisfies readonly {
  field: SheetField['kind']
  sign: string
  face: keyof typeof SIGN_FACE
}[]

function NotationFieldKey({
  field,
  sign,
  face,
}: {
  field: (typeof POPOVERS)[number]['field']
  sign: string
  face: keyof typeof SIGN_FACE
}) {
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
          ZONE_KEY,
          'aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground/40 aria-disabled:hover:bg-transparent',
        )}
      >
        <span aria-hidden className={cn(SIGN_FACE[face], ZONE_FACE)}>
          {sign}
        </span>
        <span aria-hidden className={ZONE_NAME}>
          {t(`palette.short.${POPOVER_SHORT[field]}`)}
        </span>
        <span className="sr-only">{name}</span>
        {why ? <span className="sr-only">{why}</span> : null}
      </button>
    </ToolbarItem>
  )
}

const ZONE_KEY =
  'relative flex h-15 w-full shrink-0 cursor-pointer flex-col items-center justify-center gap-1 leading-none whitespace-nowrap text-foreground transition-colors duration-quick ease-out select-none hover:bg-muted hover:duration-0 focus-visible:-outline-offset-3'

const ZONE_FACE =
  'grid h-7 w-full grid-rows-[--spacing(7)] place-items-center leading-none *:data-[slot=smufl-glyph]:size-11'
const ZONE_NAME = 'font-sans text-xs/[1.2] font-medium'

const STARTS_GROUP: readonly PaletteCategory[] = ['dynamics', 'repeats', 'techniques', 'comments']

const POPOVER_SHORT = {
  clef: 'clef',
  key: 'key',
  time: 'time',
  tempo: 'tempo',
  dynamic: 'dynamics',
  ornaments: 'ornaments',
  techniques: 'techniques',
  holds: 'holds',
  bars: 'bars',
  repeats: 'repeats',
  text: 'text',
  lyrics: 'lyrics',
  chord: 'chord',
  fingering: 'fingering',
  figures: 'figures',
} as const satisfies Readonly<Record<(typeof POPOVERS)[number]['field'], string>>

export function NotationsPanel({
  open,
  onOpen,
}: {
  open: boolean
  onOpen: (open: boolean) => void
}) {
  const { t } = useTranslation(['editor', 'common'])
  const { takes, actions } = useScoreEditorContext()
  const [popovers, setPopovers] = useState(false)
  const settings = useSettingsStoreApi()
  const saved = useSettings(selectPaletteCategory)
  const category = isNotationCategory(saved) ? saved : 'clef'
  const waits = useEditorState((state) =>
    categoryWait(category, state.layer, chosenNotes(state).length > 0),
  )
  const title = t(`palette.category.${category}`)
  const [hidden, setHidden] = usePanelHidden('notations')
  if (hidden)
    return (
      <HiddenPanel
        name={t('panels.notations')}
        tip={t('common:showPanel', { panel: t('panels.notations') })}
        side="right"
        onShow={() => setHidden(false)}
      />
    )
  return (
    <Tabs.Root value={open ? category : null} orientation="vertical" className="contents">
      {open ? (
        <TabPanel
          value={category}
          className="relative flex min-h-0 w-[var(--panel-notations,20rem)] shrink-0 flex-col bg-card line-s"
        >
          <header className="flex h-16 shrink-0 items-center gap-2 ps-4 pe-2 line-b">
            <h2 className="min-w-0 flex-1 truncate font-sans text-sm font-semibold text-foreground">
              {title}
            </h2>
            <NamesKey />
          </header>
          <fieldset
            disabled={takes.stage !== 'idle'}
            className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-4 pt-3 pb-6"
          >
            <GroupsHeaded value>
              <CategoryColumns category={category}>
                <ToolbarHere value>
                  <InZone value>
                    <Laid>
                      <PaletteSection category={category} title={title}>
                        <ToolsPaused value={waits ? t(`reason.${waits}`) : null}>
                          <TypedTools category={category} />
                        </ToolsPaused>
                        {category === 'clef' ? (
                          <KeyGrid label={t('palette.octaveLines')}>
                            <LineKeys lines={['8va', '8vb', '15ma', '15mb', '22ma', '22mb']} />
                          </KeyGrid>
                        ) : category === 'key' ? (
                          <KeyGrid label={t('scoreMenu.accidentals')}>
                            <KeyAccidentalKeys />
                          </KeyGrid>
                        ) : null}
                      </PaletteSection>
                    </Laid>
                  </InZone>
                </ToolbarHere>
              </CategoryColumns>
            </GroupsHeaded>
          </fieldset>
          <PanelEdge
            panel="notations"
            side="left"
            label={t('common:resize.width')}
            start={320}
            least={264}
            most={480}
            onFold={() => onOpen(false)}
          />
        </TabPanel>
      ) : null}
      <div className="flex min-h-0 w-rail shrink-0 flex-col line-s">
        <div
          role="group"
          aria-label={t('palette.panelsOrPopovers')}
          className="grid h-11 shrink-0 grid-cols-2 line-b"
        >
          {(
            [
              { on: !popovers, label: t('palette.panels'), Icon: Palette },
              { on: popovers, label: t('palette.popovers'), Icon: Keyboard },
            ] as const
          ).map(({ on, label, Icon }) => (
            <button
              key={label}
              type="button"
              aria-pressed={on}
              aria-label={label}
              title={label}
              onClick={() => setPopovers(Icon === Keyboard)}
              className={cn(
                COARSE_REACH,
                'relative grid cursor-pointer place-items-center text-muted-foreground transition-colors duration-quick ease-out hover:bg-muted hover:text-foreground hover:duration-0 focus-visible:-outline-offset-3 aria-pressed:chosen-look',
              )}
            >
              <Icon aria-hidden className="size-5" />
            </button>
          ))}
        </div>
        <fieldset disabled={takes.stage !== 'idle'} className="contents">
          {popovers ? (
            <Toolbar
              vertical
              label={t('palette.popovers')}
              className="flex min-h-0 flex-1 flex-col overflow-y-auto scrollbar-none"
            >
              {POPOVERS.map(({ field, sign, face }) => (
                <NotationFieldKey key={field} field={field} sign={sign} face={face} />
              ))}
              <ToolbarItem>
                <button
                  type="button"
                  title={t('barline.rehearsalMark')}
                  onClick={() => actions.dispatch({ type: 'barMarks', choice: 'rehearsalMark' })}
                  className={ZONE_KEY}
                >
                  <span aria-hidden className={cn(SIGN_FACE.sans, ZONE_FACE)}>
                    A
                  </span>
                  <span aria-hidden className={ZONE_NAME}>
                    {t('palette.short.rehearsal')}
                  </span>
                  <span className="sr-only">{t('barline.rehearsalMark')}</span>
                </button>
              </ToolbarItem>
            </Toolbar>
          ) : (
            <Tabs.List
              aria-label={t('palette.notationsToolbox')}
              className="flex min-h-0 flex-1 flex-col overflow-y-auto scrollbar-none"
            >
              {NOTATION_CATEGORIES.map((each) => {
                const name = t(`palette.category.${each}`)
                const chosen = open && each === category
                return (
                  <Tabs.Tab
                    key={each}
                    value={each}
                    title={name}
                    onClick={() => {
                      if (chosen) return onOpen(false)
                      setPaletteCategory(settings, each)
                      onOpen(true)
                    }}
                    className={cn(
                      ZONE_KEY,
                      STARTS_GROUP.includes(each) && 'line-t',
                      'aria-selected:chosen-look',
                    )}
                  >
                    <CategorySign category={each} className={ZONE_FACE} />
                    <span
                      aria-hidden
                      className={cn(ZONE_NAME, chosen ? 'font-semibold' : 'font-medium')}
                    >
                      {t(`palette.short.${each}`)}
                    </span>
                    <span className="sr-only">{name}</span>
                  </Tabs.Tab>
                )
              })}
            </Tabs.List>
          )}
        </fieldset>
        <button
          type="button"
          title={t('common:hideNamed', { panel: t('panels.notations') })}
          onClick={() => setHidden(true)}
          className={cn(ZONE_KEY, 'line-t')}
        >
          <PanelRightClose aria-hidden className="size-5.5" />
          <span className={ZONE_NAME}>{t('common:hidePanel')}</span>
        </button>
      </div>
    </Tabs.Root>
  )
}
