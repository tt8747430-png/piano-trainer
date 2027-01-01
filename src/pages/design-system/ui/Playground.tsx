import { Button, Choice, CodeBlock, ControlRow } from '@piano/ui'
import { CatchBoundary } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { cloneElement, useLayoutEffect, useRef, useState, type ReactElement } from 'react'
import parts from 'virtual:kit-options'
import { useTranslation } from 'react-i18next'
import { Switch } from '@piano/ui/primitives/switch'
import { codeOf } from '../model/code-of'
import { controlsOf, isPlain, presetValue, type Control, type Value } from '../model/controls'
import type { ComponentName } from '../model/pages'
import { HIDDEN, ONLY_WITH, rangeOf } from '../model/playable'
import { changeTarget, targetProps } from '../model/target'
import { ControlField } from './Controls'
import { FORCED, statesShownBy, type ForcedState } from './forced-states'

const ICON = 'icon'
const REACHED = 'button, a[href], input, textarea, [role=slider], [tabindex="0"]'

type Changes = Readonly<Record<string, Value>>

function changed(element: ReactElement, name: string, changes: Changes, icon: boolean) {
  const shown = changeTarget(element, name, (target) =>
    cloneElement(target, { ...changes, ...(icon ? { icon: Plus } : {}) }),
  )
  return shown ?? element
}

export function Playground({
  name,
  element,
  opened = element,
  mounted,
  reach,
  onReset,
  wide,
}: {
  name: ComponentName
  element: ReactElement
  opened?: ReactElement | undefined
  mounted?: ReactElement
  reach: (prop: string, wanted: Value) => boolean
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
  const shown = changed(element, name, changes, icon)

  const options = parts[name]?.options ?? []
  const given = targetProps(element, name) ?? {}
  const props = targetProps(shown, name) ?? {}
  const unmet = Object.entries(ONLY_WITH[name] ?? {})
    .filter(([, [prop, value]]) => props[prop] !== value)
    .map(([prop]) => prop)
  const controls = controlsOf(options, { ...props, children: changes.children ?? given.children }, [
    ...(HIDDEN[name] ?? []),
    ...unmet,
  ])
  const opens = options.some((option) => option.name === 'open')
  const takesIcon =
    typeof given.children === 'string' && options.some((option) => option.name === ICON)

  useLayoutEffect(() => {
    const reached = opens ? null : stage.current?.querySelector(REACHED)
    setStates(reached ? statesShownBy(reached) : [])
  }, [opens, changes, icon, round])
  useLayoutEffect(() => {
    const reached = opens ? null : stage.current?.querySelector(REACHED)
    if (!reached || forced === 'rest') return
    reached.setAttribute(FORCED, forced)
    return () => reached.removeAttribute(FORCED)
  })

  const change = (prop: string, value: Value) => {
    const preset = presetValue(options.find((option) => option.name === prop)?.preset)
    const plain =
      given[prop] === undefined && (value === (preset ?? false) || value === '' || isPlain(value))
    const kept = Object.fromEntries(Object.entries(changes).filter(([each]) => each !== prop))
    const settled = value === given[prop] || plain || reach(prop, value)
    setChanges(settled ? kept : { ...kept, [prop]: value })
  }
  const reset = () => {
    setChanges({})
    setIcon(false)
    setForced('rest')
    setRound(round + 1)
    onReset()
  }

  const rare = controls.filter(
    (control) =>
      !Object.hasOwn(changes, control.name) &&
      (control.kind === 'text' ? control.value === '' : control.kind === 'number') &&
      given[control.name] === undefined,
  )
  const fieldOf = (control: Control) => (
    <ControlField
      key={control.name}
      control={control}
      range={rangeOf(name, control.name, props)}
      onChange={(value) => change(control.name, value)}
    />
  )

  return (
    <figure className="@container flex flex-col card">
      <div>
        <div className="sticky top-0 z-under-dock rounded-t-card border-b border-border bg-card">
          {states.length > 0 ? (
            <div className="flex items-center border-b border-border p-2">
              <Choice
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
            className="max-h-[60dvh] scroll-fade-end overflow-auto bg-background first:rounded-t-card"
          >
            <div
              data-wide={wide ? '' : undefined}
              className="flex min-h-40 flex-wrap items-center-safe justify-center-safe gap-3 px-4 py-8 data-wide:flex-col data-wide:flex-nowrap data-wide:items-stretch lg:min-h-52 lg:px-12"
            >
              <CatchBoundary
                getResetKey={() => JSON.stringify([changes, icon, round])}
                errorComponent={() => <p role="alert">{t('play.clash')}</p>}
              >
                <PlayRound key={round}>{shown}</PlayRound>
              </CatchBoundary>
            </div>
          </div>
        </div>
        {controls.length > 0 || takesIcon ? (
          <div
            role="group"
            aria-label={t('play.controls')}
            className="grid grid-cols-1 gap-x-8 px-4 py-2 @2xl:grid-cols-2"
          >
            {controls.filter(({ kind }) => kind === 'choice').map(fieldOf)}
            {takesIcon ? (
              <ControlRow label={ICON}>
                {(id) => <Switch id={id} checked={icon} onCheckedChange={setIcon} />}
              </ControlRow>
            ) : null}
            {controls
              .filter((control) => control.kind !== 'choice' && (more || !rare.includes(control)))
              .map(fieldOf)}
            <div className="col-span-full flex items-center justify-between">
              {rare.length > 0 || more ? (
                <Button
                  tone="link"
                  className="px-0 text-sm"
                  aria-expanded={more}
                  onClick={() => setMore(!more)}
                >
                  {more ? t('play.fewer') : t('play.more', { count: rare.length })}
                </Button>
              ) : null}
              <Button tone="ghost" className="-me-3 ms-auto px-3 text-sm" onClick={reset}>
                {t('play.reset')}
              </Button>
            </div>
          </div>
        ) : null}
      </div>
      <div className="overflow-hidden rounded-b-card border-t border-border">
        <CodeBlock
          code={codeOf(changed(opened, name, changes, icon), ...(mounted ? [mounted] : []))}
        />
      </div>
    </figure>
  )
}

function PlayRound({ children }: { children: ReactElement }) {
  return children
}
