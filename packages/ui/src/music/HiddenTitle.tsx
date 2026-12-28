import { usePageHeading } from '../use-page-heading'

export function HiddenTitle({ title }: { title: string }) {
  const heading = usePageHeading<HTMLHeadingElement>(title)
  return (
    <h1 {...heading} className="sr-only">
      {title}
    </h1>
  )
}
