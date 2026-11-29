import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8')
const [size, ...clicks] = process.argv.slice(2); const [w, h] = size.split('x').map(Number)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: w, height: h } })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
for (const c of clicks) { const [role, n] = c.startsWith('tab:') ? ['tab', c.slice(4)] : ['button', c]; await p.getByRole(role, { name: new RegExp(n) }).first().click(); await p.waitForTimeout(900) }
await p.addScriptTag({ content: axe })
const r = await p.evaluate(async () => (await window.axe.run(document, { resultTypes: ['violations'] })).violations.map(v => `${v.impact} ${v.id}: ${v.nodes.length} — ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`))
console.log(size, clicks.join('>'), r.length ? '\n' + r.join('\n') : 'clean'); await b.close()
