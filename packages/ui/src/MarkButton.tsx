import { Circle, CircleCheck, Heart } from 'lucide-react'
import { use } from 'react'
import { useTranslation } from 'react-i18next'
import { ButtonBase } from './ButtonBase'
import { inPageToolbar } from './button-look'
import { ButtonPlaceContext } from './button-place'
import { cn } from './lib/cn'

const MARKS = {
  favourite: {
    icon: { off: Heart, on: Heart },
    resting: 'text-input hover:text-heart',
    on: 'text-heart hover:text-heart [&_svg]:fill-current',
  },
  learned: {
    icon: { off: Circle, on: CircleCheck },
    resting: '',
    on: 'border-transparent [--lip:transparent] bg-tint-green text-success hover:bg-tint-green active:bg-tint-green',
  },
} as const

export function MarkButton({
  mark,
  on,
  onToggle,
  label,
  labelled = false,
}: {
  mark: keyof typeof MARKS
  on: boolean
  onToggle: () => void
  label?: string
  labelled?: boolean
}) {
  const { t } = useTranslation('common')
  const place = use(ButtonPlaceContext)
  const { icon, resting, on: marked } = MARKS[mark]
  const name =
    label ??
    (mark === 'learned' ? t('learned.done') : t(on ? 'library.unfavourite' : 'library.favourite'))
  const words = labelled || (mark === 'learned' && inPageToolbar(place))
  return (
    <ButtonBase
      {...(words ? { children: name } : { label: name })}
      icon={on ? icon.on : icon.off}
      tone={words && place === 'page' ? 'outline' : undefined}
      marked={on}
      onClick={onToggle}
      className={cn(on ? marked : (place === 'row' || mark === 'learned') && resting)}
    />
  )
}
