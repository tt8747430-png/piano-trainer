import { Button, Ribbon, type MenuAction } from '@piano/ui'
import type { Editor } from '@tiptap/core'
import { useEditorState } from '@tiptap/react'
import { ArrowDown, ArrowUp, Copy, SlidersHorizontal, Trash2 } from 'lucide-react'
import { useState, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { useEveryLocale } from '@/shared/i18n'
import type { Locale } from '@piano/ui/lib'
import { fixedBlocks, selectedBlock } from '../model/doc-blocks'
import { BlockGrip } from './BlockTools'
import { nodeName } from './block-names'
import { actOnBlock } from './commands'
import { HistoryTools, MarkTools } from './MarkTools'
import { insertActions, removeBlockWithUndo, turnActions } from './menus'

type DocTab = 'home' | 'insert'

function useBlock(editor: Editor) {
  const { t } = useTranslation('learn')
  const { index, name, blocks, fixed } = useEditorState({
    editor,
    selector: ({ editor: { state } }) => {
      const at = selectedBlock(state)
      const node = state.doc.maybeChild(at)
      return {
        index: at,
        name: node ? nodeName(node, t) : t('edit.doc.block'),
        blocks: state.doc.childCount,
        fixed: fixedBlocks(state.doc),
      }
    },
  })
  const off = index < fixed
  const moves: MenuAction[] = [
    {
      key: 'up',
      label: t('edit.doc.ribbon.up'),
      icon: ArrowUp,
      disabled: index <= fixed,
      onSelect: () => actOnBlock(editor, index, 'up'),
    },
    {
      key: 'down',
      label: t('edit.doc.ribbon.down'),
      icon: ArrowDown,
      disabled: index >= blocks - 1,
      onSelect: () => actOnBlock(editor, index, 'down'),
    },
    {
      key: 'duplicate',
      label: t('edit.doc.duplicate'),
      icon: Copy,
      onSelect: () => actOnBlock(editor, index, 'duplicate'),
    },
    {
      key: 'remove',
      label: t('edit.doc.remove'),
      icon: Trash2,
      onSelect: () => removeBlockWithUndo(editor, index, t),
    },
  ]
  return { name, off, moves, turns: turnActions(editor, index, t) }
}

function useInsertGroups(editor: Editor, locale: Locale) {
  const { t } = useTranslation('learn')
  const everyLocale = useEveryLocale('learn')
  const actions = insertActions(editor, locale, t, (n) =>
    everyLocale((words) => words('edit.doc.version', { n })),
  )
  const names = [...new Set(actions.map(({ heading }) => heading ?? ''))]
  return names.map((label) => ({
    label,
    actions: actions.filter(({ heading }) => heading === label),
  }))
}

export function DocRibbon({
  editor,
  locale,
  frame,
  attached,
  settings,
  onSettings,
}: {
  editor: Editor
  locale: Locale
  frame: RefObject<HTMLDivElement | null>
  attached: boolean
  settings: boolean
  onSettings: () => void
}) {
  const { t } = useTranslation('learn')
  const [tab, setTab] = useState<DocTab>('home')
  const { name, off, moves, turns } = useBlock(editor)
  const insertGroups = useInsertGroups(editor, locale)
  return (
    <Ribbon
      label={t('edit.doc.toolbar')}
      attached={attached}
      value={tab}
      onChange={setTab}
      tabs={[
        {
          key: 'home',
          label: t('edit.doc.ribbon.home'),
          whyOff: off && !settings ? t('edit.doc.blockFirst') : undefined,
          groups: [
            { label: t('edit.doc.ribbon.font'), children: <MarkTools editor={editor} /> },
            ...(turns.length > 0
              ? [{ label: t('edit.doc.ribbon.paragraph'), actions: turns }]
              : []),
            {
              label: name,
              children: (
                <>
                  <Button
                    icon={SlidersHorizontal}
                    pressed={settings}
                    {...(off && !settings ? { reason: t('edit.doc.blockFirst') } : {})}
                    onClick={onSettings}
                  >
                    {t('edit.doc.settings')}
                  </Button>
                  <BlockGrip named editor={editor} frame={frame} />
                </>
              ),
            },
            {
              label: t('edit.doc.ribbon.arrange'),
              actions: moves,
              reason: off ? t('edit.doc.blockFirst') : undefined,
            },
          ],
        },
        { key: 'insert', label: t('edit.doc.ribbon.insert'), groups: insertGroups },
      ]}
      tools={<HistoryTools editor={editor} />}
    />
  )
}
