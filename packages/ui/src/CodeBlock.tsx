import { codeParts, type CodeKind } from './lib/code-parts'
import { useCopy } from './lib/use-copy'
import { Check, Copy } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from './Button'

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
      <div className="flex shrink-0 items-center gap-1 px-1 pt-1">
        <span role="status" className="text-sm text-muted-foreground">
          {state === 'rest' ? '' : t(`codeBlock.${state}`)}
        </span>
        <Button
          label={t('codeBlock.copy')}
          icon={state === 'copied' ? Check : Copy}
          tone="ghost"
          onClick={copy}
        />
      </div>
      <pre
        tabIndex={0}
        aria-label={t('codeBlock.label')}
        className="order-first max-h-96 min-w-0 flex-1 scroll-edges-x overflow-auto p-4 font-mono text-sm leading-5 focus-visible:-outline-offset-3"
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
