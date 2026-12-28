import { codeParts, type CodeKind } from './lib/code-parts'
import { useCopy } from './lib/use-copy'
import { Check, Copy } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { RoundButton } from './RoundButton'

const PAINT: Readonly<Record<CodeKind, string>> = {
  tag: 'text-tint-violet-text',
  text: 'text-tint-green-text',
  word: 'text-tint-sky-text',
  plain: '',
}

export function CodeBlock({ code }: { code: string }) {
  const { t } = useTranslation('common')
  const { state, copy } = useCopy(code)
  return (
    <div className="flex items-start">
      <div className="flex shrink-0 items-center gap-1 px-1 pt-0.5">
        <span role="status" className="text-footnote text-muted-foreground">
          {state === 'rest' ? '' : t(`codeBlock.${state}`)}
        </span>
        <RoundButton
          label={t('codeBlock.copy')}
          icon={state === 'copied' ? Check : Copy}
          variant="ghost"
          onClick={copy}
        />
      </div>
      <pre
        tabIndex={0}
        aria-label={t('codeBlock.label')}
        className="order-first max-h-96 min-w-0 flex-1 overflow-auto p-4 font-mono text-footnote leading-5"
      >
        <code>
          {codeParts(code).map(({ kind, text }, at) => (
            <span key={at} className={PAINT[kind]}>
              {text}
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
}
