import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 402, height: 874 }, hasTouch: true })
await p.goto('http://localhost:5191/practice/chord-player'); await p.waitForTimeout(2500)
await p.getByRole('button', { name: /^Chord sheet/ }).first().click(); await p.waitForTimeout(600)
await p.getByRole('menuitem', { name: /All chord sheets/ }).first().click(); await p.waitForTimeout(900)
await p.getByText('Twinkle').first().click(); await p.waitForTimeout(1500)
await p.getByRole('button', { name: /^Play$/ }).first().click(); await p.waitForTimeout(900); console.log("during", await p.locator("[data-slot=count-in]").count()); await p.getByRole("button", { name: /^Stop$/ }).first().click(); await p.waitForTimeout(500); console.log("after", await p.locator("[data-slot=count-in]").count())
await p.screenshot({ path: process.argv[2] }); await b.close()
