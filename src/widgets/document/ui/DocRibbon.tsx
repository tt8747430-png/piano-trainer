import { Ribbon, RibbonGroup, RibbonTool, type MenuAction } from '@piano/ui'
import type { Editor } from '@tiptap/core'
import { useEditorState } from '@tiptap/react'
import { ArrowDown, ArrowUp, Copy, SlidersHorizontal, Square, Trash2 } from 'lucide-react'
import { useState, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { useEveryLocale } from '@/shared/i18n'
import type { Locale } from '@piano/ui/lib'
import { fixedBlocks, selectedBlock } from '../model/doc-blocks'
import { BlockGrip } from './BlockTools'
import { nodeName } from './block-names'
import { actOnBlock } from './commands'
import { HistoryTools, RibbonMarks } from './MarkTools'
import { insertActions, removeBlockWithUndo, turnActions } from './menus'

type DocTab = 'home' | 'insert'

const RibbonActions = ({ actions }: { actions: readonly MenuAction[] }) =>
  actions.map(({ key, icon, label, checked, onSelect }) => (
    <RibbonTool
      key={key}
      icon={icon ?? Square}
      label={label}
      pressed={checked}
      onClick={onSelect}
    />
  ))

function HomeTools({
  editor,
  frame,
  settings,
  onSettings,
}: {
  editor: Editor
  frame: RefObject<HTMLDivElement | null>
  settings: boolean
  onSettings: () => void
}) {
  const { t } = useTranslation('learn')
  const { index, blocks, fixed, name } = useEditorState({
    editor,
    selector: ({ editor: each }) => {
      const at = selectedBlock(each.state)
      const node = each.state.doc.maybeChild(at)
      return {
        index: at,
        blocks: each.state.doc.childCount,
        fixed: fixedBlocks(each.state.doc),
        name: node ? nodeName(node, t) : t('edit.doc.block'),
      }
    },
  })
  const off = index < fixed
  const turns = turnActions(editor, index, t)
  return (
    <>
      <RibbonGroup label={t('edit.doc.ribbon.text')}>
        <RibbonMarks editor={editor} />
      </RibbonGroup>
      {turns.length > 0 ? (
        <RibbonGroup label={t('edit.doc.ribbon.paragraph')}>
          <RibbonActions actions={turns} />
        </RibbonGroup>
      ) : null}
      <RibbonGroup label={name}>
        <RibbonTool
          tall
          icon={SlidersHorizontal}
          label={t('edit.doc.settings')}
          pressed={settings}
          disabled={off && !settings}
          onClick={onSettings}
        />
        <RibbonTool
          icon={ArrowUp}
          label={t('edit.doc.ribbon.up')}
          disabled={index <= fixed}
          onClick={() => actOnBlock(editor, index, 'up')}
        />
        <RibbonTool
          icon={ArrowDown}
          label={t('edit.doc.ribbon.down')}
          disabled={off || index >= blocks - 1}
          onClick={() => actOnBlock(editor, index, 'down')}
        />
        <BlockGrip editor={editor} frame={frame} look="ribbon" />
        <RibbonTool
          icon={Copy}
          label={t('edit.doc.duplicate')}
          disabled={off}
          onClick={() => actOnBlock(editor, index, 'duplicate')}
        />
        <RibbonTool
          icon={Trash2}
          label={t('edit.doc.remove')}
          disabled={off}
          onClick={() => removeBlockWithUndo(editor, index, t)}
        />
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
      <RibbonActions actions={actions.filter((action) => action.group === group)} />
    </RibbonGroup>
  ))
}

export function DocRibbon({
  editor,
  locale,
  frame,
  pinned,
  settings,
  onSettings,
}: {
  editor: Editor
  locale: Locale
  frame: RefObject<HTMLDivElement | null>
  pinned: boolean
  settings: boolean
  onSettings: () => void
}) {
  const { t } = useTranslation('learn')
  const [tab, setTab] = useState<DocTab>('home')
  return (
    <Ribbon
      label={t('edit.doc.toolbar')}
      pinned={pinned}
      value={tab}
      onChange={setTab}
      tabs={[
        {
          key: 'home',
          label: t('edit.doc.ribbon.home'),
          content: (
            <HomeTools editor={editor} frame={frame} settings={settings} onSettings={onSettings} />
          ),
        },
        {
          key: 'insert',
          label: t('edit.doc.ribbon.insert'),
          content: <InsertTools editor={editor} locale={locale} />,
        },
      ]}
      tools={<HistoryTools editor={editor} />}
    />
  )
}
