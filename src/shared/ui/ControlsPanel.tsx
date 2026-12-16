import { Tabs } from '@base-ui/react/tabs'

export function ControlsPanel(props: Tabs.Panel.Props) {
  return <Tabs.Panel {...props} tabIndex={undefined} />
}
