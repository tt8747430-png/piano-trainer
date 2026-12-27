import { useRender } from '@base-ui/react/use-render'

export function HeadingAction({
  label,
  render,
  onClick,
}: {
  label: string
  render?: useRender.RenderProp
  onClick?: () => void
}) {
  return useRender({
    defaultTagName: 'button',
    render,
    props: {
      type: render ? undefined : 'button',
      onClick,
      className:
        '-mt-4 -mb-2 -mr-1 inline-flex min-h-11 min-w-11 items-end justify-end px-1 pb-2 text-subhead font-semibold text-link hover:underline large-text:my-0 large-text:ms-auto',
      children: label,
    },
  })
}
