import { Button, Ribbon } from '@piano/ui'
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

function BlockActions({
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
  const { index, blocks, fixed } = useEditorState({
    editor,
    selector: ({ editor: { state } }) => ({
      index: selectedBlock(state),
      blocks: state.doc.childCount,
      fixed: fixedBlocks(state.doc),
    }),
  })
  const off = index < fixed
  return (
    <>
      <Button
        icon={SlidersHorizontal}
        pressed={settings}
        disabled={off && !settings}
        onClick={onSettings}
      >
        {t('edit.doc.settings')}
      </Button>
      <Button
        icon={ArrowUp}
        disabled={index <= fixed}
        onClick={() => actOnBlock(editor, index, 'up')}
      >
        {t('edit.doc.ribbon.up')}
      </Button>
      <Button
        icon={ArrowDown}
        disabled={off || index >= blocks - 1}
        onClick={() => actOnBlock(editor, index, 'down')}
      >
        {t('edit.doc.ribbon.down')}
      </Button>
      <BlockGrip named editor={editor} frame={frame} />
      <Button icon={Copy} disabled={off} onClick={() => actOnBlock(editor, index, 'duplicate')}>
        {t('edit.doc.duplicate')}
      </Button>
      <Button icon={Trash2} disabled={off} onClick={() => removeBlockWithUndo(editor, index, t)}>
        {t('edit.doc.remove')}
      </Button>
    </>
  )
}

function useBlock(editor: Editor) {
  const { t } = useTranslation('learn')
  const { index, name } = useEditorState({
    editor,
    selector: ({ editor: { state } }) => {
      const at = selectedBlock(state)
      const node = state.doc.maybeChild(at)
      return { index: at, name: node ? nodeName(node, t) : t('edit.doc.block') }
    },
  })
  return { name, turns: turnActions(editor, index, t) }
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
  const { name, turns } = useBlock(editor)
  const insertGroups = useInsertGroups(editor, locale)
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
          groups: [
            { label: t('edit.doc.ribbon.text'), children: <MarkTools editor={editor} /> },
            ...(turns.length > 0
              ? [{ label: t('edit.doc.ribbon.paragraph'), actions: turns }]
              : []),
            {
              label: name,
              children: (
                <BlockActions
                  editor={editor}
                  frame={frame}
                  settings={settings}
                  onSettings={onSettings}
                />
              ),
            },
          ],
        },
        { key: 'insert', label: t('edit.doc.ribbon.insert'), groups: insertGroups },
      ]}
      tools={<HistoryTools editor={editor} />}
    />
  )
}
