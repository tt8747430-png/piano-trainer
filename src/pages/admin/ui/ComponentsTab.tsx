import { Bell, Inbox, Music, Plus, Settings, SunMoon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ButtonLink,
  ChoiceChips,
  Dropdown,
  Group,
  KeysIcon,
  ProgressMeter,
  ProgressRing,
  RoundButton,
  Row,
  Said,
  Segmented,
  TileMark,
} from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'

function Kind({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Group title={title}>
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">{children}</div>
    </Group>
  )
}

export function ComponentsTab() {
  const { t } = useTranslation('admin')
  const [choice, setChoice] = useState<'one' | 'two' | 'three'>('one')
  const [on, setOn] = useState(true)
  const options = (['one', 'two', 'three'] as const).map((value) => ({
    value,
    label: t(`components.options.${value}`),
  }))
  return (
    <div className="flex max-w-3xl flex-col gap-7">
      <Kind title={t('components.actions')}>
        <Button>{t('components.primary')}</Button>
        <Button variant="outline">{t('components.secondary')}</Button>
        <Button variant="soft">{t('components.soft')}</Button>
        <Button variant="ghost">{t('components.quiet')}</Button>
        <Button variant="destructive">{t('components.danger')}</Button>
        <Button disabled>{t('components.disabled')}</Button>
        <RoundButton label={t('components.round')} icon={Settings} />
        <RoundButton label={t('components.add')} icon={Plus} />
        <ButtonLink variant="link" href="#components">
          {t('components.link')}
        </ButtonLink>
      </Kind>
      <Group title={t('components.rows')}>
        <Row
          title={t('components.rowTitle')}
          detail={t('components.rowDetail')}
          icon={Music}
          paint="sand"
          onClick={() => undefined}
        />
        <Row
          as="static"
          title={t('components.choiceRow')}
          icon={SunMoon}
          paint="sky"
          control={
            <Dropdown
              label={t('components.choiceRow')}
              bare
              align="end"
              value={choice}
              options={options}
              onChange={setChoice}
            />
          }
        />
        <Row
          as="switch"
          lead={<TileMark icon={Bell} paint="grass" />}
          title={t('components.switchRow')}
          checked={on}
          onCheckedChange={setOn}
        />
      </Group>
      <Kind title={t('components.choices')}>
        <Segmented
          label={t('components.segmented')}
          value={choice}
          options={options}
          onChange={setChoice}
        />
        <ChoiceChips
          label={t('components.chips')}
          value={choice}
          options={options}
          onChange={setChoice}
        />
        <Dropdown
          label={t('components.dropdown')}
          value={choice}
          options={options}
          onChange={setChoice}
        />
      </Kind>
      <Kind title={t('components.progress')}>
        <div className="w-64">
          <ProgressMeter
            done={3}
            total={8}
            count={t('components.count', { done: 3, total: 8 })}
            said={t('components.count', { done: 3, total: 8 })}
          />
        </div>
        <ProgressRing share={0.6}>
          <KeysIcon aria-hidden className="size-5" />
        </ProgressRing>
      </Kind>
      <Kind title={t('components.feedback')}>
        <Said
          icon={Inbox}
          title={t('components.empty')}
          primary
          action={<Button>{t('components.primary')}</Button>}
        />
      </Kind>
    </div>
  )
}
