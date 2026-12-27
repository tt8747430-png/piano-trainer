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
import { ADDED, HIDDEN, INNER, ONLY_WITH } from '../model/playable'
import { changeTarget, targetProps } from '../model/target'
import { Code } from './Code'
import { ControlField, ControlRow, OneOf } from './Controls'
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
  reach,
  onReset,
  wide,
}: {
  name: ComponentName
  element: ReactElement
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
  const bare = sections.every(({ controls }) => controls.length === 0) && states.length === 0

  return (
    <figure
      className={`flex flex-col rounded-control border border-border ${bare ? '' : 'lg:grid lg:grid-cols-[minmax(0,1fr)_18rem]'}`}
    >
      <div
        className={`rounded-t-control bg-background max-lg:sticky max-lg:top-0 max-lg:z-under-dock max-lg:border-b max-lg:border-border ${bare ? '' : 'lg:rounded-e-none'}`}
      >
        <div
          ref={stage}
          data-stage=""
          data-wide={wide ? '' : undefined}
          className="flex flex-wrap items-center-safe justify-center-safe gap-3 data-wide:flex-col data-wide:flex-nowrap data-wide:items-stretch max-h-[45dvh] min-h-44 overflow-auto px-4 py-6 lg:sticky lg:top-0 lg:max-h-none lg:min-h-72 lg:overflow-visible lg:px-10 lg:py-10"
        >
          <CatchBoundary
            getResetKey={() => JSON.stringify([changes, icon, round])}
            errorComponent={() => <p role="alert">{t('play.clash')}</p>}
          >
            <PlayRound key={round}>{shown}</PlayRound>
          </CatchBoundary>
        </div>
      </div>
      {bare ? null : (
        <div
          role="group"
          aria-label={t('play.controls')}
          className="flex flex-col bg-card px-4 py-3 lg:rounded-se-control lg:border-s lg:border-border"
        >
          <div className="flex items-center justify-between">
            <p className="font-semibold">{t('play.controls')}</p>
            <Button variant="ghost" className="-me-3 px-3 text-subhead" onClick={reset}>
              {t('play.reset')}
            </Button>
          </div>
          {states.length > 0 ? (
            <ControlRow label={t('play.state')}>
              {() => (
                <OneOf
                  label={t('play.state')}
                  value={forced}
                  options={(['rest', ...states] as const).map((value) => ({
                    value,
                    label: t(`play.states.${value}`),
                  }))}
                  onChange={setForced}
                />
              )}
            </ControlRow>
          ) : null}
          {takesIcon ? (
            <ControlRow beside label={t('play.icon')}>
              {(id) => <Switch id={id} checked={icon} onCheckedChange={setIcon} />}
            </ControlRow>
          ) : null}
          {sections.map(({ of, controls }) =>
            controls.map((control) => (
              <ControlField
                key={keyOf(of, control.name)}
                control={control}
                onChange={(value) => change(of, control.name, value)}
              />
            )),
          )}
        </div>
      )}
      <div className="col-span-full overflow-hidden rounded-b-control border-t border-border bg-card">
        <Code code={codeOf(shown)} />
      </div>
    </figure>
  )
}

function PlayRound({ children }: { children: ReactElement }) {
  return children
}
