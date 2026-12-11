import { useTranslation } from 'react-i18next'
import { lineDrawn, type Line } from '@/features/score-editor'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { isTool } from '../model/shortcuts'
import { PaletteKey } from './palette-keys'
import { LineIcon } from './palette-icons'

function LineKey({ line }: { line: Line }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const drawn = useEditorState((state) => lineDrawn(state, line))
  return (
    <PaletteKey
      label={t(`lines.${line}`)}
      tool={isTool(line) ? line : undefined}
      pressed={drawn === true}
      disabled={drawn === null}
      reason={t('reason.noLine')}
      onClick={() => actions.dispatch({ type: 'line', line })}
    >
      <span aria-hidden className="size-7">
        <LineIcon line={line} />
      </span>
    </PaletteKey>
  )
}

export function LineKeys({ lines }: { lines: readonly Line[] }) {
  return lines.map((line) => <LineKey key={line} line={line} />)
}
