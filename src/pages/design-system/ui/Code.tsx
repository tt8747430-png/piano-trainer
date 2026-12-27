import { Check, Copy } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { RoundButton } from '@piano/ui'
import { codeParts, type CodeKind } from '../model/code-parts'
import { useCopy } from './use-copy'

const PAINT: Readonly<Record<CodeKind, string>> = {
  tag: 'text-on-paint-lilac',
  text: 'text-on-paint-grass',
  word: 'text-on-paint-sky',
  plain: '',
}

export function Code({ code }: { code: string }) {
  const { t } = useTranslation('design')
  const { state, copy } = useCopy(code)
  return (
    <div className="relative">
      <div className="absolute end-1 top-0.5 flex items-center gap-1 bg-card ps-2">
        <span role="status" className="text-footnote text-muted-foreground">
          {state === 'rest' ? '' : t(state)}
        </span>
        <RoundButton
          label={t('copy')}
          icon={state === 'copied' ? Check : Copy}
          variant="ghost"
          onClick={copy}
        />
      </div>
      <pre
        tabIndex={0}
        aria-label={t('code')}
        className="max-h-96 overflow-auto p-4 pe-16 font-mono text-footnote leading-5"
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
