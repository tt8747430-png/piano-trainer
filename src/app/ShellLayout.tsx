import { Outlet } from '@tanstack/react-router'
import { AppShell } from './AppShell'
import { SettingsDialogHost } from './settings-dialog/SettingsDialogHost'

export function ShellLayout() {
  return (
    <AppShell>
      <Outlet />
      <SettingsDialogHost />
    </AppShell>
  )
}
