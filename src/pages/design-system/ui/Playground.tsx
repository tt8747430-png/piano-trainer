import { CodeBlock, ControlRow, OptionPicker } from '@piano/ui'
import { CatchBoundary } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { Children, cloneElement, useLayoutEffect, useRef, useState, type ReactElement } from 'react'
import parts from 'virtual:kit-options'
import { useTranslation } from 'react-i18next'
import { Button } from '@piano/ui/primitives/button'
import { Switch } from '@piano/ui/primitives/switch'
import { codeOf } from '../model/code-of'
import { controlsOf, presetValue, type Value } from '../model/controls'
import type { ComponentName } from '../model/pages'
import { ADDED, HIDDEN, INNER, ONLY_WITH, rangeOf } from '../model/playable'
import { changeTarget, targetProps } from '../model/target'
import { ControlField } from './Controls'
import { FORCED, statesShownBy, type ForcedState } from './forced-states'

const REACHED = 'button, a[href], input, textarea, [role=slider], [tabindex="0"]'

type Changes = Readonly<Record<string, Value>>

const optionsOf = (name: string) => [...(parts[name]?.options ?? []), ...(ADDED[name] ?? [])]
const keyOf = (of: string, prop: string) => `${of}.${prop}`

function withIcon(props: Readonly<Record<string, unknown>>, icon: boolean) {
  const { children, size } = props
  if (typeof children !== 'string') return {}
  if (typeof size === 'string' && size.startsWith('icon'))
    return { children: <Plus aria-hidden />, 'aria-label': children }
  if (!icon) return {}
  return {
    children: Children.toArray([
      <Plus key="icon" data-icon="inline-start" aria-hidden />,
      children,
    ]),
  }
}

function changed(element: ReactElement, of: string, changes: Changes, icon: boolean): ReactElement {
  const shown = changeTarget(element, of, (target, props) => {
    const own = Object.fromEntries(
      Object.entries(changes)
        .filter(([key]) => key.startsWith(`${of}.`))
        .map(([key, value]) => [key.slice(of.length + 1), value]),
    )
    return cloneElement(target, { ...own, ...withIcon({ ...props, ...own }, icon) })
  })
  return shown ?? element
}

export function Playground({
  name,
  element,
  mounted,
  reach,
  onReset,
  wide,
}: {
  name: ComponentName
  element: ReactElement
  mounted?: ReactElement
  reach: (of: string, prop: string, wanted: Value) => boolean
  onReset: () => void
  wide: boolean
}) {
  const { t } = useTranslation('design')
  const [changes, setChanges] = useState<Changes>({})
  const [icon, setIcon] = useState(false)
  const [forced, setForced] = useState<ForcedState | 'rest'>('rest')
  const [states, setStates] = useState<readonly ForcedState[]>([])
  const [round, setRound] = useState(0)
  const [more, setMore] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const targets = [name, ...(INNER[name] ?? [])]
  const shown = targets.reduce((now, of) => changed(now, of, changes, icon), element)

  const sections = targets.map((of) => {
    const props = targetProps(shown, of) ?? {}
    const given = targetProps(element, of) ?? {}
    const unmet = Object.entries(ONLY_WITH[of] ?? {})
      .filter(([, [prop, value]]) => props[prop] !== value)
      .map(([prop]) => prop)
    const words = changes[keyOf(of, 'children')] ?? given.children
    return {
      of,
      controls: controlsOf(optionsOf(of), { ...props, children: words }, [
        ...(HIDDEN[of] ?? []),
        ...unmet,
      ]),
    }
  })
  const opens = optionsOf(name).some((option) => option.name === 'open')
  const takesIcon =
    typeof targetProps(element, name)?.children === 'string' &&
    optionsOf(name).some(({ name: prop, values }) => prop === 'size' && values?.includes('icon'))

  const reached = () => (opens ? null : stage.current?.querySelector(REACHED))
  useLayoutEffect(() => {
    const element = opens ? null : stage.current?.querySelector(REACHED)
    setStates(element ? statesShownBy(element) : [])
  }, [opens, changes, icon, round])
  useLayoutEffect(() => {
    const element = reached()
    if (!element || forced === 'rest') return
    element.setAttribute(FORCED, forced)
    return () => element.removeAttribute(FORCED)
  })

  const change = (of: string, prop: string, value: Value) => {
    const key = keyOf(of, prop)
    const given = targetProps(element, of)?.[prop]
    const preset = presetValue(optionsOf(of).find((option) => option.name === prop)?.preset)
    const plain = given === undefined && (value === (preset ?? false) || value === '')
    const kept = Object.fromEntries(Object.entries(changes).filter(([each]) => each !== key))
    const settled = value === given || plain || reach(of, prop, value)
    setChanges(settled ? kept : { ...kept, [key]: value })
  }
  const reset = () => {
    setChanges({})
    setIcon(false)
    setForced('rest')
    setRound(round + 1)
    onReset()
  }

  const fields = sections.flatMap(({ of, controls }) =>
    controls.map((control) => ({ key: keyOf(of, control.name), of, control })),
  )
  const rare = fields.filter(
    ({ key, control }) =>
      !Object.hasOwn(changes, key) &&
      (control.kind === 'text' ? control.value === '' : control.kind === 'number') &&
      targetProps(element, name)?.[control.name] === undefined,
  )
  const fieldOf = ({ key, of, control }: (typeof fields)[number]) => (
    <ControlField
      key={key}
      control={control}
      range={rangeOf(of, control.name, targetProps(shown, of) ?? {})}
      onChange={(value) => change(of, control.name, value)}
    />
  )

  return (
    <figure className="@container flex flex-col rounded-control border border-border bg-card">
      <div className="sticky top-0 z-under-dock rounded-t-control border-b border-border bg-card">
        {states.length > 0 ? (
          <div className="flex min-h-13 items-center border-b border-hairline px-3">
            <OptionPicker
              joined
              label={t('play.state')}
              value={forced}
              options={(['rest', ...states] as const).map((value) => ({
                value,
                label: t(`play.states.${value}`),
              }))}
              onChange={setForced}
            />
          </div>
        ) : null}
        <div
          ref={stage}
          data-stage=""
          data-wide={wide ? '' : undefined}
          className="flex max-h-[60dvh] min-h-40 flex-wrap items-center-safe justify-center-safe gap-3 overflow-auto px-4 py-8 data-wide:flex-col data-wide:flex-nowrap data-wide:items-stretch lg:min-h-52 lg:px-12"
        >
          <CatchBoundary
            getResetKey={() => JSON.stringify([changes, icon, round])}
            errorComponent={() => <p role="alert">{t('play.clash')}</p>}
          >
            <PlayRound key={round}>{shown}</PlayRound>
          </CatchBoundary>
        </div>
      </div>
      {fields.length > 0 || takesIcon ? (
        <div
          role="group"
          aria-label={t('play.controls')}
          className="grid grid-cols-1 gap-x-10 px-4 py-2 @2xl:grid-cols-2"
        >
          {fields.filter(({ control }) => control.kind === 'choice').map(fieldOf)}
          {takesIcon ? (
            <ControlRow label={t('play.icon')}>
              {(id) => <Switch id={id} checked={icon} onCheckedChange={setIcon} />}
            </ControlRow>
          ) : null}
          {fields
            .filter((field) => field.control.kind !== 'choice' && (more || !rare.includes(field)))
            .map(fieldOf)}
          <div className="col-span-full flex items-center justify-between">
            {rare.length > 0 || more ? (
              <Button
                variant="link"
                className="px-0 text-subhead"
                aria-expanded={more}
                onClick={() => setMore(!more)}
              >
                {more ? t('play.fewer') : t('play.more', { count: rare.length })}
              </Button>
            ) : null}
            <Button variant="ghost" className="-me-3 ms-auto px-3 text-subhead" onClick={reset}>
              {t('play.reset')}
            </Button>
          </div>
        </div>
      ) : null}
      <div className="overflow-hidden rounded-b-control border-t border-border">
        <CodeBlock code={codeOf(shown, ...(mounted ? [mounted] : []))} />
      </div>
    </figure>
  )
}

function PlayRound({ children }: { children: ReactElement }) {
  return children
}
