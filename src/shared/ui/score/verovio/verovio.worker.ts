import { engraveMei, loadToolkit, type EngraveOptions } from './toolkit'

type Request = { id: number; mei: string; options: EngraveOptions } | { warm: true }

self.onmessage = async (event: MessageEvent<Request>) => {
  if ('warm' in event.data) return void loadToolkit()
  const { id, mei, options } = event.data
  try {
    self.postMessage({ id, pages: await engraveMei(mei, options) })
  } catch (error) {
    self.postMessage({ id, error: String(error) })
  }
}
