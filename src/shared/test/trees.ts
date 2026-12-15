const kept = new WeakSet<Node>()

export function watchTrees(): () => void {
  const walker = document.createTreeWalker(document)
  for (let node: Node | null = document; node; node = walker.nextNode()) kept.add(node)
  const trees = new Set<Node>()
  const gather = (records: readonly MutationRecord[]) => {
    for (const record of records) {
      for (const node of record.addedNodes) trees.add(node)
      for (const node of record.removedNodes) trees.add(node)
    }
  }
  const watcher = new MutationObserver(gather)
  watcher.observe(document, { childList: true, subtree: true })
  return () => {
    gather(watcher.takeRecords())
    watcher.disconnect()
    for (const tree of trees) if (!tree.isConnected) takeApart(tree)
    trees.clear()
  }
}

function takeApart(tree: Node) {
  const nodes: Node[] = []
  const walker = document.createTreeWalker(tree)
  for (let node: Node | null = tree; node; node = walker.nextNode()) nodes.push(node)
  for (const node of nodes.reverse())
    if (!kept.has(node)) while (node.lastChild) node.removeChild(node.lastChild)
}
