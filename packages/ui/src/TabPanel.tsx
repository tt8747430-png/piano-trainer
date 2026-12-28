import { Tabs } from '@base-ui/react/tabs'

export function TabPanel(props: Tabs.Panel.Props) {
  return <Tabs.Panel {...props} tabIndex={undefined} />
}
