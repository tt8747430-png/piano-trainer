import { takeOver } from './take-over'

type Container = Parameters<typeof takeOver>[1] & {
  getRegistration(): Promise<Parameters<typeof takeOver>[0] | undefined>
}

export async function reloadNewest(
  container: Container | undefined,
  reload: () => void,
): Promise<void> {
  const registration = await container?.getRegistration().catch(() => undefined)
  if (container && registration) takeOver(registration, container, reload)
  else reload()
}
