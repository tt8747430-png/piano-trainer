import { HeartToggle } from './HeartToggle'

export function NameHeart(props: { pressed: boolean; label: string; onToggle: () => void }) {
  return <HeartToggle {...props} className="text-muted-foreground [&_svg]:size-5.5" />
}
