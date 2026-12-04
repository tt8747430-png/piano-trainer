export interface DeviceStorage {
  estimate(): Promise<{ readonly used: number; readonly quota: number } | null>
  persisted(): Promise<boolean>
  persist(): Promise<boolean>
}

export function browserDeviceStorage(): DeviceStorage {
  const storage = typeof navigator === 'undefined' ? undefined : navigator.storage
  return {
    estimate: async () => {
      if (!storage?.estimate) return null
      const { usage, quota } = await storage.estimate()
      return usage === undefined || quota === undefined ? null : { used: usage, quota }
    },
    persisted: async () => (storage?.persisted ? storage.persisted() : false),
    persist: async () => (storage?.persist ? storage.persist() : false),
  }
}
