import { Heart } from 'lucide-react'

export function NameHeart({
  pressed,
  label,
  onToggle,
}: {
  pressed: boolean
  label: string
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      onClick={onToggle}
      className="flex size-11 shrink-0 items-center justify-center rounded-pill text-muted-foreground transition-colors duration-150 ease-out hover:bg-muted aria-pressed:text-heart [&_svg]:size-5.5 aria-pressed:[&_svg]:fill-current"
    >
      <Heart aria-hidden />
    </button>
  )
}
