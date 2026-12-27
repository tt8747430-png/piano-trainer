import { Check, ChevronRight, Copy } from 'lucide-react'
import {
  Children,
  isValidElement,
  useEffect,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'
import { RoundButton } from '@piano/ui'
import { codeOf } from '../model/code-of'

const COPIED_MS = 2000

function CopyCode({ code }: { code: string }) {
  const { t } = useTranslation('design')
  const [state, setState] = useState<'rest' | 'copied' | 'failed'>('rest')
  useEffect(() => {
    if (state === 'rest') return
    const timer = setTimeout(() => setState('rest'), COPIED_MS)
    return () => clearTimeout(timer)
  }, [state])
  const copy = () => {
    navigator.clipboard.writeText(code).then(
      () => setState('copied'),
      () => setState('failed'),
    )
  }
  return (
    <div className="absolute end-1 top-1 flex items-center gap-1 bg-card">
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
  )
}

function Stage({ element, wide }: { element: ReactNode; wide: boolean }) {
  const { t } = useTranslation('design')
  const code = Children.toArray(element)
    .filter((each) => isValidElement(each))
    .map(codeOf)
    .join('\n')
  return (
    <div className="overflow-hidden rounded-control border border-hairline">
      <div
        data-wide={wide ? '' : undefined}
        className="flex min-h-32 flex-wrap items-center justify-center gap-3 bg-card p-6 data-wide:flex-col data-wide:flex-nowrap data-wide:items-stretch max-lg:p-4"
      >
        {element}
      </div>
      <details className="group/code border-t border-hairline bg-card">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-4 text-sm font-medium hover:bg-muted">
          <ChevronRight aria-hidden className="size-4 group-open/code:rotate-90" />
          {t('code')}
        </summary>
        <div className="relative border-t border-hairline">
          <CopyCode code={code} />
          <pre tabIndex={0} className="overflow-x-auto p-4 pe-16 font-mono text-footnote leading-5">
            <code>{code}</code>
          </pre>
        </div>
      </details>
    </div>
  )
}

export function Show({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return <Stage element={children} wide={wide} />
}

export function Live<T>({
  start,
  children,
  wide = false,
}: {
  start: T
  children: (value: T, set: (value: T) => void) => ReactElement
  wide?: boolean
}) {
  const [value, setValue] = useState(start)
  return <Stage element={children(value, setValue)} wide={wide} />
}

export function Specimen({
  name,
  about,
  children,
}: {
  name: string
  about: string
  children: ReactNode
}) {
  return (
    <section
      id={name}
      tabIndex={-1}
      className="flex scroll-mt-4 flex-col gap-4 border-t border-hairline py-10 outline-none"
    >
      <div className="flex flex-col gap-1">
        <h2 className="font-sans text-2xl font-semibold">{name}</h2>
        <p className="max-w-prose text-muted-foreground">{about}</p>
      </div>
      {children}
    </section>
  )
}
