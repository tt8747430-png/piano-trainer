import { useRender } from '@base-ui/react/use-render'
import { OpensMark } from './NavMarks'
import { RowFace, type RowFaceProps } from './RowFace'
import { ROW_CLASS } from './row-class'

export function RowLink({
  render,
  ...face
}: RowFaceProps & {
  render: useRender.RenderProp
}) {
  return useRender({
    defaultTagName: 'a',
    render,
    props: {
      className: ROW_CLASS,
      children: <RowFace {...face} end={<OpensMark />} />,
    },
  })
}
