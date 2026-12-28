import { ToolButton } from '@piano/ui'
import { Tabs } from '@base-ui/react/tabs'
import type { Editor } from '@tiptap/core'
import { useEditorState } from '@tiptap/react'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { useState, type ReactNode, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { useEveryLocale } from '@/shared/i18n'
import { cn, type Locale } from '@piano/ui/lib'
import type { MenuAction } from '@piano/ui'
import { fixedBlocks, selectedBlock } from '../model/doc-blocks'
import { BlockTools } from './BlockTools'
import { actOnBlock } from './commands'
import { HistoryTools, MarkTools } from './MarkTools'
import { insertActions, turnActions } from './menus'

type RibbonTab = 'home' | 'insert'
const RIBBON_TABS = ['home', 'insert'] as const satisfies readonly RibbonTab[]

function RibbonGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex shrink-0 flex-col justify-between gap-1 px-3 not-first:line-s"
    >
      <div className="flex flex-1 items-center">{children}</div>
      <span aria-hidden className="text-center text-xs text-muted-foreground">
        {label}
      </span>
    </div>
  )
}

function RibbonTiles({ actions }: { actions: readonly MenuAction[] }) {
  return (
    <div className="grid grid-flow-col grid-rows-3 gap-x-1">
      {actions.map(({ key, icon: Icon, label, checked, onSelect }) => (
        <button
          key={key}
          type="button"
          aria-pressed={checked}
          onMouseDown={(event) => event.preventDefault()}
          onClick={onSelect}
          className="flex h-8 items-center gap-2 rounded-inner px-2 text-start text-sm whitespace-nowrap transition-colors duration-quick hover:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground pointer-coarse:h-11"
        >
          {Icon ? <Icon aria-hidden className="size-4 shrink-0" /> : null}
          {label}
        </button>
      ))}
    </div>
  )
}

function HomeTools({ editor, frame }: { editor: Editor; frame: RefObject<HTMLDivElement | null> }) {
  const { t } = useTranslation('learn')
  const { index, blocks, fixed } = useEditorState({
    editor,
    selector: ({ editor: each }) => ({
      index: selectedBlock(each.state),
      blocks: each.state.doc.childCount,
      fixed: fixedBlocks(each.state.doc),
      kind: each.state.doc.maybeChild(selectedBlock(each.state))?.type.name,
    }),
  })
  const turns = turnActions(editor, index, t)
  return (
    <>
      <RibbonGroup label={t('edit.doc.ribbon.history')}>
        <HistoryTools editor={editor} />
      </RibbonGroup>
      <RibbonGroup label={t('edit.doc.ribbon.text')}>
        <MarkTools editor={editor} />
      </RibbonGroup>
      {turns.length > 0 ? (
        <RibbonGroup label={t('edit.doc.ribbon.paragraph')}>
          <RibbonTiles actions={turns} />
        </RibbonGroup>
      ) : null}
      <RibbonGroup label={t('edit.doc.block')}>
        <ToolButton
          keepsSelection
          label={t('edit.doc.ribbon.up')}
          disabled={index <= fixed}
          onClick={() => actOnBlock(editor, index, 'up')}
        >
          <ArrowUp aria-hidden />
        </ToolButton>
        <ToolButton
          keepsSelection
          label={t('edit.doc.ribbon.down')}
          disabled={index < fixed || index >= blocks - 1}
          onClick={() => actOnBlock(editor, index, 'down')}
        >
          <ArrowDown aria-hidden />
        </ToolButton>
        <BlockTools editor={editor} frame={frame} />
      </RibbonGroup>
    </>
  )
}

function InsertTools({ editor, locale }: { editor: Editor; locale: Locale }) {
  const { t } = useTranslation('learn')
  const everyLocale = useEveryLocale('learn')
  const actions = insertActions(editor, locale, t, (n) =>
    everyLocale((words) => words('edit.doc.version', { n })),
  )
  const groups = [...new Set(actions.map(({ group }) => group ?? ''))]
  return groups.map((group) => (
    <RibbonGroup key={group} label={group}>
      <RibbonTiles actions={actions.filter((action) => action.group === group)} />
    </RibbonGroup>
  ))
}

export function DocRibbon({
  editor,
  locale,
  frame,
}: {
  editor: Editor
  locale: Locale
  frame: RefObject<HTMLDivElement | null>
}) {
  const { t } = useTranslation('learn')
  const [tab, setTab] = useState<RibbonTab>('home')
  return (
    <Tabs.Root
      value={tab}
      onValueChange={(next) => setTab(next === 'insert' ? 'insert' : 'home')}
      aria-label={t('edit.doc.toolbar')}
      className="sticky top-16 z-20 mb-6 ml-[50%] flex w-[min(56rem,calc(100vw-20rem))] -translate-x-1/2 flex-col rounded-card border border-border bg-popover "
    >
      <Tabs.List className="flex gap-1 px-3 pt-2">
        {RIBBON_TABS.map((each) => (
          <Tabs.Tab
            key={each}
            value={each}
            onMouseDown={(event) => event.preventDefault()}
            className={cn(
              'relative h-9 rounded-inner px-4 text-subhead font-semibold text-muted-foreground transition-colors duration-quick hover:text-foreground aria-selected:text-foreground pointer-coarse:h-11',
              'after:absolute after:inset-x-4 after:bottom-0.5 after:h-0.5 after:rounded-full after:bg-primary after:opacity-0 aria-selected:after:opacity-100',
            )}
          >
            {t(`edit.doc.ribbon.${each}`)}
          </Tabs.Tab>
        ))}
      </Tabs.List>
      <Tabs.Panel
        value={tab}
        className="flex min-h-32 justify-start overflow-x-auto overscroll-x-contain py-2"
      >
        {tab === 'home' ? (
          <HomeTools editor={editor} frame={frame} />
        ) : (
          <InsertTools editor={editor} locale={locale} />
        )}
      </Tabs.Panel>
    </Tabs.Root>
  )
}
