import type { EngraverReply, EngraverRequest } from './engraver-messages'
import { engraveMei, loadToolkit } from './toolkit'

const reply = (message: EngraverReply) => self.postMessage(message)

self.onmessage = async (event: MessageEvent<EngraverRequest>) => {
  if ('warm' in event.data) return void loadToolkit()
  const { id, mei, options } = event.data
  try {
    reply({ id, pages: await engraveMei(mei, options) })
  } catch (error) {
    reply({ id, error: String(error) })
  }
}
